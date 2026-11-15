import { z } from "zod";

export const createViewingSchema = z.object({
  propertyId: z.number().int().positive(),
  preferredAt: z.string().datetime(),
  message: z.string().trim().max(1000).default(""),
});

export const viewingIdSchema = z.string().cuid();

export const updateViewingStatusSchema = z.object({
  status: z.enum(["CONFIRMED", "COMPLETED", "REJECTED", "CANCELLED"]),
});
