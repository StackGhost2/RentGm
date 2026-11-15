CREATE TABLE "Conversation" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "propertyId" INTEGER NOT NULL,
    "customerLastReadAt" TIMESTAMP(3),
    "providerLastReadAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Conversation_customerId_propertyId_key"
ON "Conversation"("customerId", "propertyId");
CREATE INDEX "Conversation_customerId_updatedAt_idx"
ON "Conversation"("customerId", "updatedAt");
CREATE INDEX "Conversation_providerId_updatedAt_idx"
ON "Conversation"("providerId", "updatedAt");
CREATE INDEX "Message_conversationId_createdAt_idx"
ON "Message"("conversationId", "createdAt");
CREATE INDEX "Message_senderId_createdAt_idx"
ON "Message"("senderId", "createdAt");

ALTER TABLE "Conversation"
ADD CONSTRAINT "Conversation_customerId_fkey"
FOREIGN KEY ("customerId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Conversation"
ADD CONSTRAINT "Conversation_providerId_fkey"
FOREIGN KEY ("providerId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Conversation"
ADD CONSTRAINT "Conversation_propertyId_fkey"
FOREIGN KEY ("propertyId") REFERENCES "Property"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Message"
ADD CONSTRAINT "Message_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Message"
ADD CONSTRAINT "Message_senderId_fkey"
FOREIGN KEY ("senderId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
