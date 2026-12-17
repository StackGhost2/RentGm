import { createHmac } from "node:crypto";
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createPaymentRequest: vi.fn(),
  getUserForSession: vi.fn(),
  listPaymentRequests: vi.fn(),
  processModemPayWebhook: vi.fn(),
  startPaymentCheckout: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));

vi.mock("../src/modules/payments/payments.service.js", () => ({
  createPaymentRequest: mocks.createPaymentRequest,
  listPaymentRequests: mocks.listPaymentRequests,
  processModemPayWebhook: mocks.processModemPayWebhook,
  startPaymentCheckout: mocks.startPaymentCheckout,
}));

import { errorHandler } from "../src/middleware/errorHandler.js";
import { modemPayWebhook } from "../src/modules/payments/payments.controller.js";
import { paymentRequestsRoutes } from "../src/modules/payments/payments.routes.js";

const app = express();
app.post(
  "/api/modempay/webhook",
  express.raw({ type: "application/json" }),
  modemPayWebhook,
);
app.use(express.json());
app.use("/api/payment-requests", paymentRequestsRoutes);
app.use(errorHandler);

const customer = {
  id: "customer-1",
  fullName: "Fatou Jallow",
  email: "fatou@example.com",
  phone: null,
  role: "CUSTOMER" as const,
};
const provider = { ...customer, id: "provider-1", role: "PROVIDER" as const };
const cookie = `rentgm_session=${"a".repeat(64)}`;

describe("payment requests API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows a provider to create a request in a conversation", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.createPaymentRequest.mockResolvedValue({ id: "clpaymentrequest123456789" });

    const response = await request(app)
      .post("/api/payment-requests")
      .set("Cookie", cookie)
      .send({
        conversationId: "clconversation1234567890",
        amountGmd: 12500,
        purpose: "First month's rent and deposit",
        agreementConfirmed: true,
      });

    expect(response.status).toBe(201);
    expect(mocks.createPaymentRequest).toHaveBeenCalledWith(
      provider.id,
      "clconversation1234567890",
      12500,
      "First month's rent and deposit",
    );
  });

  it("does not allow a renter to create provider payment requests", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);

    const response = await request(app)
      .post("/api/payment-requests")
      .set("Cookie", cookie)
      .send({
        conversationId: "clconversation1234567890",
        amountGmd: 12500,
        purpose: "First month's rent",
        agreementConfirmed: true,
      });

    expect(response.status).toBe(403);
    expect(mocks.createPaymentRequest).not.toHaveBeenCalled();
  });

  it("rejects amounts below Modem Pay's documented minimum", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);

    const response = await request(app)
      .post("/api/payment-requests")
      .set("Cookie", cookie)
      .send({
        conversationId: "clconversation1234567890",
        amountGmd: 9,
        purpose: "Rent",
        agreementConfirmed: true,
      });

    expect(response.status).toBe(400);
    expect(mocks.createPaymentRequest).not.toHaveBeenCalled();
  });

  it("allows only renters to start checkout", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);

    const response = await request(app)
      .post("/api/payment-requests/clpaymentrequest123456789/checkout")
      .set("Cookie", cookie);

    expect(response.status).toBe(403);
    expect(mocks.startPaymentCheckout).not.toHaveBeenCalled();
  });

  it("accepts a webhook only with the signature of its exact raw body", async () => {
    const secret = "test-webhook-secret";
    vi.stubEnv("MODEMPAY_WEBHOOK_SECRET", secret);
    const rawBody = JSON.stringify({
      event: "charge.succeeded",
      payload: {
        id: "transaction-1",
        amount: 12500,
        currency: "GMD",
        test_mode: true,
        metadata: {
          payment_request_id: "request-1",
          payment_attempt_id: "attempt-1",
        },
      },
    });
    const signature = createHmac("sha512", secret).update(rawBody).digest("hex");

    const response = await request(app)
      .post("/api/modempay/webhook")
      .set("Content-Type", "application/json")
      .set("x-modem-signature", signature)
      .send(rawBody);

    expect(response.status).toBe(200);
    expect(mocks.processModemPayWebhook).toHaveBeenCalledWith(JSON.parse(rawBody));
  });

  it("rejects webhook requests with an invalid signature", async () => {
    vi.stubEnv("MODEMPAY_WEBHOOK_SECRET", "test-webhook-secret");

    const response = await request(app)
      .post("/api/modempay/webhook")
      .set("Content-Type", "application/json")
      .set("x-modem-signature", "invalid")
      .send('{"event":"charge.succeeded","payload":{}}');

    expect(response.status).toBe(400);
    expect(mocks.processModemPayWebhook).not.toHaveBeenCalled();
  });
});
