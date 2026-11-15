import { z } from "zod";

export const userIdSchema = z.string().trim().min(1).max(64);

export const updateUserStatusSchema = z.object({
  status: z.enum(["Active", "Pending", "Suspended"]),
});

export const verificationSubmissionSchema = z.object({
  propertyId: z.number().int().positive(),
  documents: z.array(z.string().trim().min(1).max(120)).min(1).max(10),
});

export const verificationDecisionSchema = z.object({
  status: z.enum(["Verified", "Rejected"]),
  notes: z.string().trim().max(2000).optional(),
});

export const reportSubmissionSchema = z.object({
  propertyId: z.number().int().positive(),
  reason: z.enum([
    "Suspected scam",
    "Incorrect information",
    "Duplicate listing",
    "Inappropriate content",
    "Other",
  ]),
  description: z.string().trim().min(10).max(5000),
});

export const reportUpdateSchema = z.object({
  status: z.enum(["Open", "Investigating", "Resolved", "Dismissed"]),
  adminNote: z.string().trim().max(4000).optional(),
});

export const recordIdSchema = z.string().trim().min(1).max(64);
