import { Prisma } from "../../generated/prisma/client.js";
import { getPrismaClient } from "../../db/prisma.js";
import type { UserRole } from "../../generated/prisma/client.js";
import { AppError } from "../../shared/AppError.js";

const paymentRequestInclude = {
  conversation: {
    select: {
      customer: { select: { id: true, fullName: true } },
      property: { select: { id: true, title: true } },
    },
  },
  provider: { select: { id: true, fullName: true } },
  attempts: {
    where: { status: "SUCCEEDED" as const },
    select: { transactionReference: true, paymentMethod: true },
    orderBy: { createdAt: "desc" as const },
    take: 1,
  },
} as const;

const toPaymentRequestResponse = (request: {
  id: string;
  amountGmd: number;
  purpose: string;
  status: string;
  paidAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  conversation: {
    customer: { id: string; fullName: string };
    property: { id: number; title: string };
  };
  provider: { id: string; fullName: string };
  attempts: { transactionReference: string | null; paymentMethod: string | null }[];
}) => ({
  id: request.id,
  amountGmd: request.amountGmd,
  purpose: request.purpose,
  status: request.status,
  paidAt: request.paidAt?.toISOString() ?? null,
  createdAt: request.createdAt.toISOString(),
  updatedAt: request.updatedAt.toISOString(),
  customer: request.conversation.customer,
  provider: request.provider,
  property: request.conversation.property,
  transactionReference: request.attempts[0]?.transactionReference ?? null,
  paymentMethod: request.attempts[0]?.paymentMethod ?? null,
});

export const listPaymentRequests = async (userId: string, role: UserRole) => {
  const where = role === "CUSTOMER"
    ? { conversation: { is: { customerId: userId } } }
    : { providerId: userId };
  const requests = await getPrismaClient().paymentRequest.findMany({
    where,
    include: paymentRequestInclude,
    orderBy: { createdAt: "desc" },
  });
  return requests.map(toPaymentRequestResponse);
};

export const createPaymentRequest = async (
  providerId: string,
  conversationId: string,
  amountGmd: number,
  purpose: string,
) => {
  const prisma = getPrismaClient();
  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      providerId,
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
  if (!conversation) throw new AppError("Conversation not found.", 404);
  if (conversation.paymentRequests.length > 0) {
    throw new AppError("This conversation already has an unpaid payment request.", 409);
  }

  try {
    const request = await prisma.paymentRequest.create({
      data: { conversationId, providerId, amountGmd, purpose },
      include: paymentRequestInclude,
    });
    return toPaymentRequestResponse(request);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError("This conversation already has an unpaid payment request.", 409);
    }
    throw error;
  }
};

const paymentIntentResponse = async (response: Response) => {
  const responseText = await response.text();
  let payload: unknown;
  try {
    payload = JSON.parse(responseText);
  } catch {
    throw new Error(`Modem Pay returned invalid JSON (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(`Modem Pay rejected the payment intent (HTTP ${response.status}): ${responseText}`);
  }
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("payment_link" in payload.data) ||
    typeof payload.data.payment_link !== "string" ||
    !("currency" in payload.data) ||
    payload.data.currency !== "GMD"
  ) {
    throw new Error("Modem Pay returned an unexpected payment intent response.");
  }
  let paymentUrl: URL;
  try {
    paymentUrl = new URL(payload.data.payment_link);
  } catch {
    throw new Error("Modem Pay returned an invalid checkout URL.");
  }
  if (paymentUrl.protocol !== "https:") {
    throw new Error("Modem Pay returned a non-HTTPS checkout URL.");
  }
  return {
    paymentLink: paymentUrl.toString(),
    intentId: "id" in payload.data && typeof payload.data.id === "string"
      ? payload.data.id
      : null,
  };
};

export const startPaymentCheckout = async (customerId: string, paymentRequestId: string) => {
  const secretKey = process.env.MODEMPAY_SECRET_KEY;
  const mode = process.env.MODEMPAY_MODE ?? "test";
  if (!secretKey) throw new AppError("Modem Pay is not configured on the server.", 503);
  const expectedPrefix = mode === "live" ? "sk_live_" : "sk_test_";
  if (!secretKey.startsWith(expectedPrefix)) {
    throw new AppError("The configured Modem Pay key does not match the selected mode.", 503);
  }

  const prisma = getPrismaClient();
  const request = await prisma.paymentRequest.findFirst({
    where: {
      id: paymentRequestId,
      conversation: { is: { customerId } },
    },
    include: {
      attempts: {
        where: { status: "CREATED" },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
  if (!request) throw new AppError("Payment request not found.", 404);
  if (request.status === "PAID") {
    throw new AppError("This payment request has already been paid.", 409);
  }

  const activeAttempt = request.attempts[0];
  if (activeAttempt?.paymentLink) return { paymentLink: activeAttempt.paymentLink };
  let attempt = activeAttempt;
  if (!attempt) {
    attempt = await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.paymentRequest.updateMany({
        where: { id: request.id, status: "REQUESTED" },
        data: { status: "CHECKOUT_STARTED" },
      });
      if (claimed.count !== 1) {
        throw new AppError("This payment request is already being processed.", 409);
      }
      return transaction.paymentAttempt.create({
        data: { paymentRequestId: request.id },
      });
    });
  }
  const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";
  const paymentUrl = new URL("/customer/payments", frontendUrl).toString();

  let intent: Awaited<ReturnType<typeof paymentIntentResponse>>;
  try {
    const response = await fetch("https://api.modempay.com/v1/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": attempt.id,
      },
      body: JSON.stringify({
        data: {
          amount: request.amountGmd,
          currency: "GMD",
          from_sdk: false,
          title: request.purpose,
          metadata: {
            payment_request_id: request.id,
            payment_attempt_id: attempt.id,
          },
          return_url: paymentUrl,
          cancel_url: paymentUrl,
        },
      }),
    });
    intent = await paymentIntentResponse(response);
  } catch (error) {
    console.error("Modem Pay checkout initialization failed", error);
    throw new AppError("Could not start payment checkout. Please try again later.", 502);
  }

  await prisma.paymentAttempt.update({
    where: { id: attempt.id },
    data: {
      paymentLink: intent.paymentLink,
      modemPaymentIntentId: intent.intentId,
    },
  });
  return { paymentLink: intent.paymentLink };
};

export const processModemPayWebhook = async (event: {
  event: string;
  payload: {
    amount?: number;
    currency?: string;
    test_mode?: boolean;
    id?: string;
    payment_intent_id?: string;
    transaction_reference?: string;
    payment_method?: string;
    metadata?: Record<string, unknown>;
  };
}) => {
  if (!["charge.succeeded", "charge.failed", "charge.cancelled"].includes(event.event)) {
    return;
  }

  const metadata = event.payload.metadata;
  const attemptId = metadata?.payment_attempt_id;
  const paymentRequestId = metadata?.payment_request_id;
  if (typeof attemptId !== "string" || typeof paymentRequestId !== "string") {
    return;
  }
  if (
    typeof event.payload.amount !== "number" ||
    event.payload.currency !== "GMD" ||
    typeof event.payload.test_mode !== "boolean"
  ) {
    throw new AppError("Modem Pay payment event is missing required payment details.", 400);
  }
  const mode = process.env.MODEMPAY_MODE ?? "test";
  if (event.payload.test_mode !== (mode === "test")) {
    throw new AppError("Modem Pay payment event mode does not match this server.", 400);
  }

  const prisma = getPrismaClient();
  await prisma.$transaction(async (transaction) => {
    const attempt = await transaction.paymentAttempt.findFirst({
      where: {
        id: attemptId,
        paymentRequestId,
        paymentRequest: { is: { status: "CHECKOUT_STARTED" } },
      },
      include: { paymentRequest: { select: { id: true, amountGmd: true } } },
    });
    if (!attempt) return;
    if (attempt.paymentRequest.amountGmd !== event.payload.amount) {
      throw new AppError("Modem Pay payment amount does not match the payment request.", 400);
    }

    const nextAttemptStatus = event.event === "charge.succeeded"
      ? "SUCCEEDED"
      : event.event === "charge.cancelled" ? "CANCELLED" : "FAILED";
    const changed = await transaction.paymentAttempt.updateMany({
      where: { id: attempt.id, status: "CREATED" },
      data: { status: nextAttemptStatus },
    });
    if (changed.count !== 1) return;

    if (event.event === "charge.succeeded") {
      await transaction.paymentAttempt.update({
        where: { id: attempt.id },
        data: {
          modemPaymentIntentId: event.payload.payment_intent_id ?? undefined,
          modemTransactionId: event.payload.id ?? undefined,
          transactionReference: event.payload.transaction_reference ?? undefined,
          paymentMethod: event.payload.payment_method ?? undefined,
        },
      });
      await transaction.paymentRequest.updateMany({
        where: { id: paymentRequestId, status: "CHECKOUT_STARTED" },
        data: { status: "PAID", paidAt: new Date() },
      });
    } else {
      await transaction.paymentRequest.updateMany({
        where: { id: paymentRequestId, status: "CHECKOUT_STARTED" },
        data: { status: "REQUESTED" },
      });
    }
  });
};
