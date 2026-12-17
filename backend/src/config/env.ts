import { z } from "zod";

const optionalValue = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().min(1).optional(),
);

const emailSender = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().refine((value) => {
    const displayAddress = /^(?:[^<>]*\s)?<([^<>]+)>$/.exec(value);
    return z.string().email().safeParse(displayAddress?.[1] ?? value).success;
  }, "Must be a valid email address or sender name and email").optional(),
);

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  FRONTEND_URL: z.string().url().default("http://localhost:5173"),
  MODEMPAY_SECRET_KEY: optionalValue,
  MODEMPAY_WEBHOOK_SECRET: optionalValue,
  MODEMPAY_MODE: z.enum(["test", "live"]).default("test"),
  POSTMARK_SERVER_TOKEN: optionalValue,
  POSTMARK_FROM_EMAIL: emailSender,
  CLOUDINARY_CLOUD_NAME: optionalValue,
  CLOUDINARY_API_KEY: optionalValue,
  CLOUDINARY_API_SECRET: optionalValue,
}).superRefine((config, context) => {
  const expectedPrefix = config.MODEMPAY_MODE === "test" ? "sk_test_" : "sk_live_";
  if (
    config.MODEMPAY_SECRET_KEY &&
    !config.MODEMPAY_SECRET_KEY.startsWith(expectedPrefix)
  ) {
    context.addIssue({
      code: "custom",
      path: ["MODEMPAY_SECRET_KEY"],
      message: `Must be a ${config.MODEMPAY_MODE}-mode Modem Pay secret key.`,
    });
  }
});

export const env = envSchema.parse(process.env);
