import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createConversation: vi.fn(),
  createMessage: vi.fn(),
  getConversation: vi.fn(),
  getUserForSession: vi.fn(),
  listConversations: vi.fn(),
  listMessages: vi.fn(),
  markConversationRead: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));

vi.mock("../src/modules/conversations/conversations.service.js", () => ({
  createConversation: mocks.createConversation,
  getConversation: mocks.getConversation,
  listConversations: mocks.listConversations,
  markConversationRead: mocks.markConversationRead,
}));

vi.mock("../src/modules/messages/messages.service.js", () => ({
  createMessage: mocks.createMessage,
  listMessages: mocks.listMessages,
}));

import { errorHandler } from "../src/middleware/errorHandler.js";
import { conversationsRoutes } from "../src/modules/conversations/conversations.routes.js";
import { messagesRoutes } from "../src/modules/messages/messages.routes.js";

const app = express();
app.use(express.json());
app.use("/api/conversations", conversationsRoutes);
app.use("/api/conversations", messagesRoutes);
app.use(errorHandler);

const customer = {
  id: "customer-1",
  fullName: "Fatou Jallow",
  email: "fatou@example.com",
  phone: null,
  role: "CUSTOMER" as const,
};
const provider = {
  ...customer,
  id: "provider-1",
  role: "PROVIDER" as const,
};
const cookie = `rentgm_session=${"c".repeat(64)}`;
const conversation = {
  id: "conversation-1",
  customer: { id: customer.id, fullName: customer.fullName },
  provider: { id: provider.id, fullName: "Property Provider" },
  property: { id: 21, title: "Apartment in Kotu", location: "Kotu", images: [] },
  latestMessage: null,
  unreadCount: 0,
  updatedAt: "2026-11-11T12:00:00.000Z",
};

describe("conversations and messages API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires authentication and limits access to customer/provider roles", async () => {
    const unauthenticated = await request(app).get("/api/conversations");
    expect(unauthenticated.status).toBe(401);

    mocks.getUserForSession.mockResolvedValue({
      ...customer,
      role: "ADMIN",
    });
    const admin = await request(app)
      .get("/api/conversations")
      .set("Cookie", cookie);

    expect(admin.status).toBe(403);
    expect(mocks.listConversations).not.toHaveBeenCalled();
  });

  it("lists conversations scoped to the authenticated participant", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.listConversations.mockResolvedValue([conversation]);

    const response = await request(app)
      .get("/api/conversations")
      .set("Cookie", cookie);

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([conversation]);
    expect(mocks.listConversations).toHaveBeenCalledWith(provider.id, "PROVIDER");
  });

  it("allows customers to start a conversation with an active listing", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.createConversation.mockResolvedValue({ conversation, created: true });

    const response = await request(app)
      .post("/api/conversations")
      .set("Cookie", cookie)
      .send({ propertyId: 21, initialMessage: "I am interested." });

    expect(response.status).toBe(201);
    expect(response.body.data).toEqual(conversation);
    expect(mocks.createConversation).toHaveBeenCalledWith(
      customer.id,
      21,
      "I am interested.",
    );
  });

  it("does not allow providers to start conversations", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);

    const response = await request(app)
      .post("/api/conversations")
      .set("Cookie", cookie)
      .send({ propertyId: 21, initialMessage: "Hello." });

    expect(response.status).toBe(403);
    expect(mocks.createConversation).not.toHaveBeenCalled();
  });

  it("marks a conversation read only through the authenticated participant", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.markConversationRead.mockResolvedValue(undefined);

    const response = await request(app)
      .patch("/api/conversations/conversation-1/read")
      .set("Cookie", cookie);

    expect(response.status).toBe(204);
    expect(mocks.markConversationRead).toHaveBeenCalledWith(
      customer.id,
      "CUSTOMER",
      "conversation-1",
    );
  });

  it("lists and sends messages only for a participant conversation", async () => {
    const message = {
      id: "message-1",
      conversationId: conversation.id,
      senderId: customer.id,
      body: "Hello.",
      createdAt: "2026-11-11T12:01:00.000Z",
    };
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.listMessages.mockResolvedValue({
      messages: [message],
      hasMore: false,
      nextCursor: null,
    });
    mocks.createMessage.mockResolvedValue(message);

    const list = await request(app)
      .get("/api/conversations/conversation-1/messages")
      .set("Cookie", cookie);
    const sent = await request(app)
      .post("/api/conversations/conversation-1/messages")
      .set("Cookie", cookie)
      .send({ body: " Hello. " });

    expect(list.status).toBe(200);
    expect(list.body.data).toEqual({
      messages: [message],
      hasMore: false,
      nextCursor: null,
    });
    expect(mocks.listMessages).toHaveBeenCalledWith(
      provider.id,
      "PROVIDER",
      conversation.id,
      undefined,
    );
    expect(sent.status).toBe(201);
    expect(mocks.createMessage).toHaveBeenCalledWith(
      provider.id,
      "PROVIDER",
      conversation.id,
      "Hello.",
    );
  });

  it("rejects empty message content", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);

    const response = await request(app)
      .post("/api/conversations/conversation-1/messages")
      .set("Cookie", cookie)
      .send({ body: "  " });

    expect(response.status).toBe(400);
    expect(mocks.createMessage).not.toHaveBeenCalled();
  });

  it("passes a validated message cursor to the service", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.listMessages.mockResolvedValue({
      messages: [],
      hasMore: false,
      nextCursor: null,
    });

    const response = await request(app)
      .get("/api/conversations/conversation-1/messages?before=message-cursor")
      .set("Cookie", cookie);

    expect(response.status).toBe(200);
    expect(mocks.listMessages).toHaveBeenCalledWith(
      customer.id,
      "CUSTOMER",
      "conversation-1",
      "message-cursor",
    );
  });
});
