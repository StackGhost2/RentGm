import { Prisma } from "../../generated/prisma/client.js";
import type { UserRole } from "../../generated/prisma/client.js";
import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";
import { publishToUser } from "../events/eventBus.js";

const conversationSummaryInclude = {
  customer: { select: { id: true, fullName: true } },
  provider: { select: { id: true, fullName: true } },
  property: { select: { id: true, title: true, location: true, images: true } },
  messages: {
    take: 1,
    orderBy: { createdAt: "desc" as const },
    select: { id: true, conversationId: true, body: true, senderId: true, createdAt: true },
  },
} as const;

const participantFilter = (userId: string, role: UserRole) =>
  role === "CUSTOMER" ? { customerId: userId } : { providerId: userId };

const toSummary = async (conversation: {
  id: string;
  customerId: string;
  providerId: string;
  customerLastReadAt: Date | null;
  providerLastReadAt: Date | null;
  updatedAt: Date;
  customer: { id: string; fullName: string };
  provider: { id: string; fullName: string };
  property: { id: number; title: string; location: string; images: string[] };
  messages: { id: string; body: string; senderId: string; createdAt: Date }[];
}, userId: string, role: UserRole) => {
  const isCustomer = role === "CUSTOMER";
  const lastReadAt = isCustomer
    ? conversation.customerLastReadAt
    : conversation.providerLastReadAt;
  const unreadCount = await getPrismaClient().message.count({
    where: {
      conversationId: conversation.id,
      senderId: { not: userId },
      ...(lastReadAt ? { createdAt: { gt: lastReadAt } } : {}),
    },
  });
  const latestMessage = conversation.messages[0];

  return {
    id: conversation.id,
    customer: conversation.customer,
    provider: conversation.provider,
    property: conversation.property,
    latestMessage: latestMessage
      ? {
          id: latestMessage.id,
          conversationId: conversation.id,
          body: latestMessage.body,
          senderId: latestMessage.senderId,
          createdAt: latestMessage.createdAt,
        }
      : null,
    unreadCount,
    updatedAt: conversation.updatedAt,
  };
};

export const listConversations = async (userId: string, role: UserRole) => {
  const conversations = await getPrismaClient().conversation.findMany({
    where: {
      ...participantFilter(userId, role),
      messages: { some: {} },
    },
    include: conversationSummaryInclude,
    orderBy: { updatedAt: "desc" },
  });
  return Promise.all(conversations.map((conversation) => toSummary(conversation, userId, role)));
};

export const getConversation = async (
  userId: string,
  role: UserRole,
  conversationId: string,
) => {
  const conversation = await getPrismaClient().conversation.findFirst({
    where: {
      id: conversationId,
      ...participantFilter(userId, role),
      messages: { some: {} },
    },
    include: conversationSummaryInclude,
  });
  if (!conversation) throw new AppError("Conversation not found.", 404);
  return toSummary(conversation, userId, role);
};

export const createConversation = async (
  customerId: string,
  propertyId: number,
  initialMessage: string,
) => {
  const prisma = getPrismaClient();
  const property = await prisma.property.findFirst({
    where: { id: propertyId, status: "Active", ownerId: { not: null } },
    select: { id: true, ownerId: true },
  });
  if (!property?.ownerId) throw new AppError("Active property not found.", 404);

  const existing = await prisma.conversation.findUnique({
    where: { customerId_propertyId: { customerId, propertyId } },
    select: {
      id: true,
      providerId: true,
      messages: {
        take: 1,
        select: { id: true },
      },
    },
  });
  if (existing) {
    if (existing.providerId !== property.ownerId) {
      throw new AppError("This property's provider has changed. Please contact support.", 409);
    }
    if (existing.messages.length === 0) {
      const createdMessage = await prisma.$transaction(async (transaction) => {
        const message = await transaction.message.create({
          data: { conversationId: existing.id, senderId: customerId, body: initialMessage },
          select: { id: true },
        });
        await transaction.conversation.update({
          where: { id: existing.id },
          data: { customerLastReadAt: new Date() },
        });
        return message;
      });
      const event = {
        type: "message.created",
        conversationId: existing.id,
        messageId: createdMessage.id,
      } as const;
      publishToUser(customerId, event);
      publishToUser(existing.providerId, event);
    }
    return { conversation: await getConversation(customerId, "CUSTOMER", existing.id), created: false };
  }

  try {
    const conversation = await prisma.conversation.create({
      data: {
        customerId,
        providerId: property.ownerId,
        propertyId,
        customerLastReadAt: new Date(),
        messages: {
          create: { senderId: customerId, body: initialMessage },
        },
      },
      select: {
        id: true,
        messages: {
          take: 1,
          select: { id: true },
        },
      },
    });
    const initialMessageId = conversation.messages[0]?.id;
    if (!initialMessageId) {
      throw new Error("The initial conversation message was not created.");
    }
    const event = {
      type: "message.created",
      conversationId: conversation.id,
      messageId: initialMessageId,
    } as const;
    publishToUser(customerId, event);
    publishToUser(property.ownerId, event);
    return { conversation: await getConversation(customerId, "CUSTOMER", conversation.id), created: true };
  } catch (error) {
    // Concurrent first contacts converge on the unique customer/property conversation.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
      throw error;
    }
    const raced = await prisma.conversation.findUnique({
      where: { customerId_propertyId: { customerId, propertyId } },
      select: { id: true },
    });
    if (raced) {
      return { conversation: await getConversation(customerId, "CUSTOMER", raced.id), created: false };
    }
    throw error;
  }
};

export const markConversationRead = async (
  userId: string,
  role: UserRole,
  conversationId: string,
) => {
  const where = {
    id: conversationId,
    ...participantFilter(userId, role),
  };
  const data = role === "CUSTOMER"
    ? { customerLastReadAt: new Date() }
    : { providerLastReadAt: new Date() };
  const result = await getPrismaClient().conversation.updateMany({ where, data });
  if (result.count !== 1) throw new AppError("Conversation not found.", 404);
};
