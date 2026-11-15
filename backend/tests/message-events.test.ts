import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  conversationFindFirst: vi.fn(),
  conversationUpdate: vi.fn(),
  messageCreate: vi.fn(),
  publishToUser: vi.fn(),
  transaction: vi.fn<
    (callback: (transaction: object) => Promise<unknown>) => Promise<unknown>
  >(),
}));

vi.mock("../src/db/prisma.js", () => ({
  getPrismaClient: () => ({
    $transaction: mocks.transaction,
  }),
}));

vi.mock("../src/modules/events/eventBus.js", () => ({
  publishToUser: mocks.publishToUser,
}));

import { createMessage } from "../src/modules/messages/messages.service.js";

describe("message event notifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation(async (callback) =>
      callback({
        conversation: {
          findFirst: mocks.conversationFindFirst,
          update: mocks.conversationUpdate,
        },
        message: { create: mocks.messageCreate },
      }),
    );
    mocks.conversationFindFirst.mockResolvedValue({
      id: "conversation-1",
      customerId: "customer-1",
      providerId: "provider-1",
    });
    mocks.messageCreate.mockResolvedValue({ id: "message-1", body: "Hello" });
    mocks.conversationUpdate.mockResolvedValue({});
  });

  it("notifies both participants only after the message transaction commits", async () => {
    const order: string[] = [];
    mocks.transaction.mockImplementation(async (callback) => {
      const result = await callback({
        conversation: {
          findFirst: mocks.conversationFindFirst,
          update: mocks.conversationUpdate,
        },
        message: { create: mocks.messageCreate },
      });
      order.push("committed");
      return result;
    });
    mocks.publishToUser.mockImplementation(() => order.push("published"));

    await createMessage("customer-1", "CUSTOMER", "conversation-1", "Hello");

    const event = {
      type: "message.created",
      conversationId: "conversation-1",
      messageId: "message-1",
    };
    expect(mocks.publishToUser).toHaveBeenNthCalledWith(1, "customer-1", event);
    expect(mocks.publishToUser).toHaveBeenNthCalledWith(2, "provider-1", event);
    expect(order).toEqual(["committed", "published", "published"]);
  });
});
