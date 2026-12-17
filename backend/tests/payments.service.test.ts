import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  conversationFindFirst: vi.fn(),
  paymentRequestCreate: vi.fn(),
  paymentRequestFindMany: vi.fn(),
  paymentRequestUpdateMany: vi.fn(),
  paymentAttemptFindFirst: vi.fn(),
  paymentAttemptUpdateMany: vi.fn(),
  paymentAttemptUpdate: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("../src/db/prisma.js", () => ({
  getPrismaClient: () => ({
    conversation: { findFirst: mocks.conversationFindFirst },
    paymentRequest: {
      create: mocks.paymentRequestCreate,
      findMany: mocks.paymentRequestFindMany,
      updateMany: mocks.paymentRequestUpdateMany,
    },
    paymentAttempt: {
      findFirst: mocks.paymentAttemptFindFirst,
      updateMany: mocks.paymentAttemptUpdateMany,
      update: mocks.paymentAttemptUpdate,
    },
    $transaction: mocks.transaction,
  }),
}));

import { AppError } from "../src/shared/AppError.js";
import {
  createPaymentRequest,
  processModemPayWebhook,
} from "../src/modules/payments/payments.service.js";

const requestRecord = {
  id: "request-1",
  amountGmd: 12500,
  purpose: "First month's rent",
  status: "REQUESTED",
  paidAt: null,
  createdAt: new Date("2026-11-26T12:00:00.000Z"),
  updatedAt: new Date("2026-11-26T12:00:00.000Z"),
  conversation: {
    customer: { id: "customer-1", fullName: "Fatou Jallow" },
    property: { id: 21, title: "Apartment in Kotu" },
  },
  provider: { id: "provider-1", fullName: "Modou Jallow" },
  attempts: [],
};

describe("payment request service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a payment request only for a provider-owned conversation", async () => {
    mocks.conversationFindFirst.mockResolvedValue({
      id: "conversation-1",
      paymentRequests: [],
    });
    mocks.paymentRequestCreate.mockResolvedValue(requestRecord);

    await expect(createPaymentRequest(
      "provider-1",
      "conversation-1",
      12500,
      "First month's rent",
    )).resolves.toMatchObject({
      id: requestRecord.id,
      amountGmd: requestRecord.amountGmd,
      customer: requestRecord.conversation.customer,
    });

    expect(mocks.conversationFindFirst).toHaveBeenCalledWith({
      where: {
        id: "conversation-1",
        providerId: "provider-1",
        messages: { some: {} },
      },
      select: {
        id: true,
        paymentRequests: {
          where: { status: { in: ["REQUESTED", "CHECKOUT_STARTED"] } },
          select: { id: true },
          take: 1,
        },
      },
    });
    expect(mocks.paymentRequestCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: {
        conversationId: "conversation-1",
        providerId: "provider-1",
        amountGmd: 12500,
        purpose: "First month's rent",
      },
    }));
  });

  it("does not allow a provider to request payment in someone else's conversation", async () => {
    mocks.conversationFindFirst.mockResolvedValue(null);

    await expect(createPaymentRequest(
      "other-provider",
      "conversation-1",
      12500,
      "First month's rent",
    )).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.paymentRequestCreate).not.toHaveBeenCalled();
  });

  it("prevents multiple unpaid requests in one conversation", async () => {
    mocks.conversationFindFirst.mockResolvedValue({
      id: "conversation-1",
      paymentRequests: [{ id: "existing-request" }],
    });

    await expect(createPaymentRequest(
      "provider-1",
      "conversation-1",
      12500,
      "First month's rent",
    )).rejects.toMatchObject({ statusCode: 409 });
    expect(mocks.paymentRequestCreate).not.toHaveBeenCalled();
  });

  it("marks a request paid only for a matching signed-success event", async () => {
    mocks.paymentAttemptFindFirst.mockResolvedValue({
      id: "attempt-1",
      paymentRequest: { id: "request-1", amountGmd: 12500 },
    });
    mocks.paymentAttemptUpdateMany.mockResolvedValue({ count: 1 });
    mocks.paymentAttemptUpdate.mockResolvedValue({});
    mocks.paymentRequestUpdateMany.mockResolvedValue({ count: 1 });
    mocks.transaction.mockImplementation(
      (callback: (transaction: unknown) => Promise<unknown>) => callback({
        paymentAttempt: {
          findFirst: mocks.paymentAttemptFindFirst,
          updateMany: mocks.paymentAttemptUpdateMany,
          update: mocks.paymentAttemptUpdate,
        },
        paymentRequest: { updateMany: mocks.paymentRequestUpdateMany },
      }),
    );
    vi.stubEnv("MODEMPAY_MODE", "test");

    await processModemPayWebhook({
      event: "charge.succeeded",
      payload: {
        amount: 12500,
        currency: "GMD",
        test_mode: true,
        metadata: {
          payment_attempt_id: "attempt-1",
          payment_request_id: "request-1",
        },
      },
    });

    expect(mocks.paymentAttemptUpdateMany).toHaveBeenCalledWith({
      where: { id: "attempt-1", status: "CREATED" },
      data: { status: "SUCCEEDED" },
    });
    expect(mocks.paymentRequestUpdateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "request-1", status: "CHECKOUT_STARTED" },
      data: expect.objectContaining({ status: "PAID", paidAt: expect.any(Date) }),
    }));
  });

  it("does not mark a request paid when the webhook amount differs", async () => {
    mocks.paymentAttemptFindFirst.mockResolvedValue({
      id: "attempt-1",
      paymentRequest: { id: "request-1", amountGmd: 12500 },
    });
    mocks.transaction.mockImplementation(
      (callback: (transaction: unknown) => Promise<unknown>) => callback({
        paymentAttempt: { findFirst: mocks.paymentAttemptFindFirst },
        paymentRequest: { updateMany: mocks.paymentRequestUpdateMany },
      }),
    );
    vi.stubEnv("MODEMPAY_MODE", "test");

    await expect(processModemPayWebhook({
      event: "charge.succeeded",
      payload: {
        amount: 500,
        currency: "GMD",
        test_mode: true,
        metadata: {
          payment_attempt_id: "attempt-1",
          payment_request_id: "request-1",
        },
      },
    })).rejects.toBeInstanceOf(AppError);
    expect(mocks.paymentRequestUpdateMany).not.toHaveBeenCalled();
  });

  it("does not process a live event on a test-mode server", async () => {
    vi.stubEnv("MODEMPAY_MODE", "test");

    await expect(processModemPayWebhook({
      event: "charge.succeeded",
      payload: {
        amount: 12500,
        currency: "GMD",
        test_mode: false,
        metadata: {
          payment_attempt_id: "attempt-1",
          payment_request_id: "request-1",
        },
      },
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(mocks.transaction).not.toHaveBeenCalled();
  });
});
