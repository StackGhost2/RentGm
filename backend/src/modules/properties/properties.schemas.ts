import { z } from "zod";

export const propertyStatusSchema = z.enum([
  "Active",
  "Pending",
  "Rejected",
  "Rented",
  "Inactive",
]);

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
