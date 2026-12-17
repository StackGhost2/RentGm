export type PaymentRequestStatus = "REQUESTED" | "CHECKOUT_STARTED" | "PAID";

export interface PaymentRequest {
  id: string;
  amountGmd: number;
  purpose: string;
  status: PaymentRequestStatus;
  paidAt: string | null;
  createdAt: string;
  customer: { id: string; fullName: string };
  provider: { id: string; fullName: string };
  property: { id: number; title: string };
  transactionReference: string | null;
  paymentMethod: string | null;
}

const API_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const apiError = async (response: Response) => {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "object" &&
      body.error !== null &&
      "message" in body.error &&
      typeof body.error.message === "string"
    ) return body.error.message;
  } catch {
    return `Payment request failed (${response.status}).`;
  }
  return `Payment request failed (${response.status}).`;
};

const parsePaymentRequest = (value: unknown): PaymentRequest => {
  if (typeof value !== "object" || value === null) {
    throw new Error("The payment requests API returned an invalid request.");
  }
  const record = value as Record<string, unknown>;
  const customer = record.customer;
  const provider = record.provider;
  const property = record.property;
  if (
    typeof record.id !== "string" ||
    typeof record.amountGmd !== "number" ||
    typeof record.purpose !== "string" ||
    !["REQUESTED", "CHECKOUT_STARTED", "PAID"].includes(String(record.status)) ||
    !(record.paidAt === null || typeof record.paidAt === "string") ||
    typeof record.createdAt !== "string" ||
    !(record.transactionReference === null || typeof record.transactionReference === "string") ||
    !(record.paymentMethod === null || typeof record.paymentMethod === "string") ||
    typeof customer !== "object" ||
    customer === null ||
    typeof provider !== "object" ||
    provider === null ||
    typeof property !== "object" ||
    property === null
  ) {
    throw new Error("The payment requests API returned an invalid request.");
  }
  const customerRecord = customer as Record<string, unknown>;
  const providerRecord = provider as Record<string, unknown>;
  const propertyRecord = property as Record<string, unknown>;
  if (
    typeof customerRecord.id !== "string" ||
    typeof customerRecord.fullName !== "string" ||
    typeof providerRecord.id !== "string" ||
    typeof providerRecord.fullName !== "string" ||
    !Number.isInteger(propertyRecord.id) ||
    typeof propertyRecord.title !== "string"
  ) {
    throw new Error("The payment requests API returned invalid participant details.");
  }
  return {
    id: record.id,
    amountGmd: record.amountGmd,
    purpose: record.purpose,
    status: record.status as PaymentRequestStatus,
    paidAt: record.paidAt,
    createdAt: record.createdAt,
    customer: { id: customerRecord.id, fullName: customerRecord.fullName },
    provider: { id: providerRecord.id, fullName: providerRecord.fullName },
    property: { id: Number(propertyRecord.id), title: propertyRecord.title },
    transactionReference: record.transactionReference,
    paymentMethod: record.paymentMethod,
  };
};

export const fetchPaymentRequests = async (): Promise<PaymentRequest[]> => {
  const response = await fetch(`${API_URL}/api/payment-requests`, {
    credentials: "same-origin",
  });
  if (!response.ok) throw new Error(await apiError(response));
  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("paymentRequests" in payload.data) ||
    !Array.isArray(payload.data.paymentRequests)
  ) throw new Error("The payment requests API returned an invalid response.");
  return payload.data.paymentRequests.map(parsePaymentRequest);
};

export const createPaymentRequest = async (
  conversationId: string,
  amountGmd: number,
  purpose: string,
): Promise<PaymentRequest> => {
  const response = await fetch(`${API_URL}/api/payment-requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({
      conversationId,
      amountGmd,
      purpose,
      agreementConfirmed: true,
    }),
  });
  if (!response.ok) throw new Error(await apiError(response));
  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("paymentRequest" in payload.data)
  ) throw new Error("The payment requests API returned an invalid response.");
  return parsePaymentRequest(payload.data.paymentRequest);
};

export const startPaymentCheckout = async (paymentRequestId: string): Promise<string> => {
  const response = await fetch(
    `${API_URL}/api/payment-requests/${encodeURIComponent(paymentRequestId)}/checkout`,
    {
      method: "POST",
      credentials: "same-origin",
    },
  );
  if (!response.ok) throw new Error(await apiError(response));
  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("paymentLink" in payload.data) ||
    typeof payload.data.paymentLink !== "string"
  ) throw new Error("The checkout API returned an invalid response.");
  const paymentUrl = new URL(payload.data.paymentLink);
  if (paymentUrl.protocol !== "https:") {
    throw new Error("The checkout API returned an unsafe payment link.");
  }
  return paymentUrl.toString();
};
