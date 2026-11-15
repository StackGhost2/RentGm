import { z } from "zod";

export const propertyStatusSchema = z.enum([
  "Active",
  "Pending",
  "Rejected",
  "Rented",
  "Inactive",
  "Deleted",
]);

export const propertyIdSchema = z.coerce.number().int().positive();

const propertyFields = {
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(10000),
  type: z.string().trim().min(1).max(80),
  price: z.number().positive(),
  bedrooms: z.number().int().nonnegative(),
  bathrooms: z.number().int().nonnegative(),
  area: z.number().nonnegative(),
  location: z.string().trim().min(1).max(160),
  address: z.string().trim().min(1).max(300),
  furnished: z.string().trim().min(1).max(80),
  amenities: z.array(z.string().trim().min(1).max(80)).max(50),
  images: z.array(z.string().min(1).max(2_000_000)).max(5),
};

export const createPropertySchema = z.object(propertyFields);

export const updatePropertySchema = z.object(propertyFields).partial().refine(
  (property) => Object.keys(property).length > 0,
  "At least one property field must be provided.",
);

export const updateOwnedPropertyStatusSchema = z.object({
  status: z.enum(["Inactive", "Pending"]),
});

export const updateAdminPropertyStatusSchema = z.object({
  status: z.enum(["Active", "Rejected", "Inactive"]),
});

export const assignPropertyOwnerSchema = z.object({
  ownerEmail: z.string().trim().email().transform((email) => email.toLowerCase()),
});

export const propertySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  description: z.string(),
  type: z.string(),
  price: z.number(),
  bedrooms: z.number().int(),
  bathrooms: z.number().int(),
  area: z.number(),
  location: z.string(),
  address: z.string(),
  furnished: z.string(),
  amenities: z.array(z.string()),
  images: z.array(z.string()),
  status: propertyStatusSchema,
});
