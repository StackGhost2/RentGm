import { z } from "zod";

export const savedPropertyIdSchema = z.coerce.number().int().positive();

export const savePropertySchema = z.object({
  propertyId: savedPropertyIdSchema,
});
