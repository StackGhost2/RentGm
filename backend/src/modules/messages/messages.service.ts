import type { UserRole } from "../../generated/prisma/client.js";
import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";
import { publishToUser } from "../events/eventBus.js";

const participantFilter = (userId: string, role: UserRole) =>
  role === "CUSTOMER" ? { customerId: userId } : { providerId: userId };

export const listMessages = async (
  userId: string,
  role: UserRole,
  conversationId: string,
  before?: string,
) => {
  const prisma = getPrismaClient();
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, ...participantFilter(userId, role) },
    select: { id: true },
  });
  if (!conversation) throw new AppError("Conversation not found.", 404);

  if (before) {
    const cursorMessage = await prisma.message.findFirst({
      where: { id: before, conversationId },
      select: { id: true },
    });
    if (!cursorMessage) throw new AppError("Message cursor not found.", 400);
  }

  const page = await prisma.message.findMany({
    where: { conversationId },
    include: { sender: { select: { id: true, fullName: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 101,
    ...(before ? { cursor: { id: before }, skip: 1 } : {}),
  });
  const hasMore = page.length > 100;
  const messages = page.slice(0, 100).reverse();
  return {
    messages,
    hasMore,
    nextCursor: hasMore ? messages[0]?.id ?? null : null,
  };
};

export const createMessage = async (
  userId: string,
  role: UserRole,
  conversationId: string,
  body: string,
) => {
  const prisma = getPrismaClient();
  const result = await prisma.$transaction(async (transaction) => {
    const conversation = await transaction.conversation.findFirst({
      where: { id: conversationId, ...participantFilter(userId, role) },
      select: { id: true, customerId: true, providerId: true },
    });
    if (!conversation) throw new AppError("Conversation not found.", 404);

    const message = await transaction.message.create({
      data: { conversationId, senderId: userId, body },
      include: { sender: { select: { id: true, fullName: true } } },
    });
    await transaction.conversation.update({
      where: { id: conversationId },
      data: role === "CUSTOMER"
        ? { customerLastReadAt: new Date() }
        : { providerLastReadAt: new Date() },
    });
    return { message, customerId: conversation.customerId, providerId: conversation.providerId };
  });
  const event = {
    type: "message.created" as const,
    conversationId,
    messageId: result.message.id,
  };
  publishToUser(result.customerId, event);
  publishToUser(result.providerId, event);
  return result.message;
};
