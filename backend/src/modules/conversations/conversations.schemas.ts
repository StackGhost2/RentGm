import { z } from "zod";

export const createConversationSchema = z.object({
  propertyId: z.number().int().positive(),
  initialMessage: z.string().trim().min(1).max(5000),
});

export const conversationIdSchema = z.string().trim().min(1).max(30);
