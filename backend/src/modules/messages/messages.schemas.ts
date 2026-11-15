import { z } from "zod";
import { conversationIdSchema } from "../conversations/conversations.schemas.js";

export const messageRouteParamsSchema = z.object({
  conversationId: conversationIdSchema,
});

export const messageCursorSchema = z.string().trim().min(1).max(30).optional();

export const createMessageSchema = z.object({
  body: z.string().trim().min(1).max(5000),
});
