import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findActiveProperty: vi.fn(),
  findConversation: vi.fn(),
  findConversations: vi.fn(),
  createMessage: vi.fn(),
  updateConversation: vi.fn(),
  countMessages: vi.fn(),
  transaction: vi.fn(),
  publishToUser: vi.fn(),
}));

vi.mock("../src/db/prisma.js", () => ({
  getPrismaClient: () => ({
    property: { findFirst: mocks.findActiveProperty },
    conversation: {
      findUnique: mocks.findConversation,
      findFirst: mocks.findConversation,
      findMany: mocks.findConversations,
      update: mocks.updateConversation,
    },
    message: { count: mocks.countMessages },
    $transaction: mocks.transaction,
  }),
}));

vi.mock("../src/modules/events/eventBus.js", () => ({
  publishToUser: mocks.publishToUser,
}));

import { createConversation, listConversations } from "../src/modules/conversations/conversations.service.js";

describe("conversation service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("only lists conversations that contain at least one message", async () => {
    mocks.findConversations.mockResolvedValue([]);

    await expect(listConversations("provider-1", "PROVIDER")).resolves.toEqual([]);

    expect(mocks.findConversations).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        providerId: "provider-1",
        messages: { some: {} },
      },
    }));
  });

  it("starts an existing empty thread with the customer's first message", async () => {
    mocks.findActiveProperty.mockResolvedValue({ id: 21, ownerId: "provider-1" });
    mocks.findConversation
      .mockResolvedValueOnce({
        id: "conversation-1",
        providerId: "provider-1",
        messages: [],
      })
      .mockResolvedValueOnce({
        id: "conversation-1",
        customerId: "customer-1",
        providerId: "provider-1",
        customerLastReadAt: new Date(),
        providerLastReadAt: null,
        updatedAt: new Date(),
        customer: { id: "customer-1", fullName: "Customer" },
        provider: { id: "provider-1", fullName: "Provider" },
        property: { id: 21, title: "Apartment", location: "Kotu", images: [] },
        messages: [{
          id: "message-1",
          conversationId: "conversation-1",
          body: "Hello, I'm interested.",
          senderId: "customer-1",
          createdAt: new Date(),
        }],
      });
    mocks.transaction.mockImplementation(async (callback: (transaction: unknown) => Promise<unknown>) =>
      callback({
        message: { create: mocks.createMessage },
        conversation: { update: mocks.updateConversation },
      }),
    );
    mocks.createMessage.mockResolvedValue({ id: "message-1" });
    mocks.updateConversation.mockResolvedValue({});
    mocks.countMessages.mockResolvedValue(0);

    const result = await createConversation(
      "customer-1",
      21,
      "Hello, I'm interested.",
    );

    expect(result.created).toBe(false);
    expect(result.conversation.latestMessage?.id).toBe("message-1");
    expect(mocks.createMessage).toHaveBeenCalledWith({
      data: {
        conversationId: "conversation-1",
        senderId: "customer-1",
        body: "Hello, I'm interested.",
      },
      select: { id: true },
    });
    expect(mocks.publishToUser).toHaveBeenCalledWith("provider-1", {
      type: "message.created",
      conversationId: "conversation-1",
      messageId: "message-1",
    });
  });
});
