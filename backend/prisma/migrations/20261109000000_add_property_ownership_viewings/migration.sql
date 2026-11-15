CREATE TYPE "ViewingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'REJECTED', 'CANCELLED');

ALTER TABLE "Property"
ADD COLUMN "ownerId" TEXT;

CREATE INDEX "Property_ownerId_status_idx" ON "Property"("ownerId", "status");

ALTER TABLE "Property"
ADD CONSTRAINT "Property_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ViewingRequest" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "propertyId" INTEGER NOT NULL,
    "preferredAt" TIMESTAMP(3) NOT NULL,
    "message" TEXT NOT NULL DEFAULT '',
    "status" "ViewingStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ViewingRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ViewingRequest_customerId_status_preferredAt_idx"
ON "ViewingRequest"("customerId", "status", "preferredAt");
CREATE INDEX "ViewingRequest_propertyId_status_preferredAt_idx"
ON "ViewingRequest"("propertyId", "status", "preferredAt");

ALTER TABLE "ViewingRequest"
ADD CONSTRAINT "ViewingRequest_customerId_fkey"
FOREIGN KEY ("customerId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ViewingRequest"
ADD CONSTRAINT "ViewingRequest_propertyId_fkey"
FOREIGN KEY ("propertyId") REFERENCES "Property"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
