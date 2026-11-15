import { z } from "zod";

const optionalValue = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().min(1).optional(),
);

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  FRONTEND_URL: z.string().url().default("http://localhost:5173"),
  SENDGRID_API_KEY: optionalValue,
  SENDGRID_FROM_EMAIL: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().email().optional(),
  ),
  CLOUDINARY_CLOUD_NAME: optionalValue,
  CLOUDINARY_API_KEY: optionalValue,
  CLOUDINARY_API_SECRET: optionalValue,
});

export const env = envSchema.parse(process.env);
