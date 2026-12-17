import { z } from "zod";

export const createPaymentRequestSchema = z.object({
  conversationId: z.string().cuid(),
  amountGmd: z.number().int().min(10).max(2_147_483_647),
  purpose: z.string().trim().min(3).max(120),
  agreementConfirmed: z.literal(true),
});

export const paymentRequestIdSchema = z.string().cuid();

export const modemPayWebhookSchema = z.object({
  event: z.string(),
  payload: z.object({
    id: z.string().optional(),
    payment_intent_id: z.string().optional(),
    transaction_reference: z.string().optional(),
    payment_method: z.string().optional(),
    amount: z.number().optional(),
    currency: z.string().optional(),
    test_mode: z.boolean().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  }).passthrough(),
}).passthrough();
