CREATE TYPE "PaymentRequestStatus" AS ENUM ('REQUESTED', 'CHECKOUT_STARTED', 'PAID');
CREATE TYPE "PaymentAttemptStatus" AS ENUM ('CREATED', 'SUCCEEDED', 'FAILED', 'CANCELLED');

CREATE TABLE "PaymentRequest" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "amountGmd" INTEGER NOT NULL,
    "purpose" TEXT NOT NULL,
    "status" "PaymentRequestStatus" NOT NULL DEFAULT 'REQUESTED',
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PaymentAttempt" (
    "id" TEXT NOT NULL,
    "paymentRequestId" TEXT NOT NULL,
    "modemPaymentIntentId" TEXT,
    "modemTransactionId" TEXT,
    "transactionReference" TEXT,
    "paymentMethod" TEXT,
    "paymentLink" TEXT,
    "status" "PaymentAttemptStatus" NOT NULL DEFAULT 'CREATED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentAttempt_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PaymentAttempt_modemPaymentIntentId_key"
ON "PaymentAttempt"("modemPaymentIntentId");
CREATE UNIQUE INDEX "PaymentAttempt_modemTransactionId_key"
ON "PaymentAttempt"("modemTransactionId");
CREATE INDEX "PaymentRequest_providerId_status_createdAt_idx"
ON "PaymentRequest"("providerId", "status", "createdAt");
CREATE INDEX "PaymentRequest_conversationId_status_createdAt_idx"
ON "PaymentRequest"("conversationId", "status", "createdAt");
CREATE UNIQUE INDEX "PaymentRequest_one_unpaid_per_conversation_key"
ON "PaymentRequest"("conversationId")
WHERE "status" IN ('REQUESTED', 'CHECKOUT_STARTED');
CREATE INDEX "PaymentAttempt_paymentRequestId_status_createdAt_idx"
ON "PaymentAttempt"("paymentRequestId", "status", "createdAt");

ALTER TABLE "PaymentRequest"
ADD CONSTRAINT "PaymentRequest_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PaymentRequest"
ADD CONSTRAINT "PaymentRequest_providerId_fkey"
FOREIGN KEY ("providerId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PaymentAttempt"
ADD CONSTRAINT "PaymentAttempt_paymentRequestId_fkey"
FOREIGN KEY ("paymentRequestId") REFERENCES "PaymentRequest"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
