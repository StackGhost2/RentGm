import { createHmac, timingSafeEqual } from "node:crypto";
import type { Request, RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import {
  createPaymentRequestSchema,
  modemPayWebhookSchema,
  paymentRequestIdSchema,
} from "./payments.schemas.js";
import {
  createPaymentRequest,
  listPaymentRequests,
  processModemPayWebhook,
  startPaymentCheckout,
} from "./payments.service.js";

const getIdentity = (request: Request) => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);
  return request.authUser;
};

export const getPaymentRequests: RequestHandler = asyncHandler(async (request, response) => {
  const user = getIdentity(request);
  if (user.role !== "CUSTOMER" && user.role !== "PROVIDER") {
    throw new AppError("You do not have permission to view payment requests.", 403);
  }
  response.json({ data: { paymentRequests: await listPaymentRequests(user.id, user.role) } });
});

export const postPaymentRequest: RequestHandler = asyncHandler(async (request, response) => {
  const user = getIdentity(request);
  if (user.role !== "PROVIDER") {
    throw new AppError("Only providers can create payment requests.", 403);
  }
  const parsed = createPaymentRequestSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Payment request details are invalid.", 400);
  const paymentRequest = await createPaymentRequest(
    user.id,
    parsed.data.conversationId,
    parsed.data.amountGmd,
    parsed.data.purpose,
  );
  response.status(201).json({ data: { paymentRequest } });
});

export const postPaymentCheckout: RequestHandler = asyncHandler(async (request, response) => {
  const user = getIdentity(request);
  if (user.role !== "CUSTOMER") {
    throw new AppError("Only renters can start checkout for a payment request.", 403);
  }
  const parsedId = paymentRequestIdSchema.safeParse(request.params.id);
  if (!parsedId.success) throw new AppError("Payment request ID is invalid.", 400);
  const checkout = await startPaymentCheckout(user.id, parsedId.data);
  response.json({ data: checkout });
});

const isValidSignature = (rawBody: Buffer, signature: string, secret: string) => {
  if (!/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", secret).update(rawBody).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(expected, received);
};

export const modemPayWebhook: RequestHandler = asyncHandler(async (request, response) => {
  const secret = process.env.MODEMPAY_WEBHOOK_SECRET;
  if (!secret) {
    response.status(503).send("Webhook is not configured.");
    return;
  }
  if (!Buffer.isBuffer(request.body)) {
    response.status(400).send("Expected the raw JSON request body.");
    return;
  }

  const signature = request.header("x-modem-signature") ?? "";
  if (!isValidSignature(request.body, signature, secret)) {
    response.status(400).send("Invalid webhook signature.");
    return;
  }

  let rawPayload: unknown;
  try {
    rawPayload = JSON.parse(request.body.toString("utf8"));
  } catch {
    response.status(400).send("Invalid webhook JSON.");
    return;
  }
  const event = modemPayWebhookSchema.safeParse(rawPayload);
  if (!event.success) {
    response.status(400).send("Invalid webhook event.");
    return;
  }

  await processModemPayWebhook(event.data);
  response.sendStatus(200);
});
