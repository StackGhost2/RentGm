import { z } from "zod";

export const updateUserProfileSchema = z.object({
  fullName: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()).optional(),
  phone: z.string().trim().max(40).optional(),
  location: z.string().trim().max(160).optional(),
  bio: z.string().trim().max(2000).optional(),
}).refine(
  (profile) => Object.keys(profile).length > 0,
  "At least one profile field must be provided.",
);

export type UserProfileUpdate = z.infer<typeof updateUserProfileSchema>;
