CREATE TABLE "SavedProperty" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "propertyId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedProperty_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SavedProperty_userId_propertyId_key"
ON "SavedProperty"("userId", "propertyId");
CREATE INDEX "SavedProperty_userId_createdAt_idx"
ON "SavedProperty"("userId", "createdAt");

ALTER TABLE "SavedProperty"
ADD CONSTRAINT "SavedProperty_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SavedProperty"
ADD CONSTRAINT "SavedProperty_propertyId_fkey"
FOREIGN KEY ("propertyId") REFERENCES "Property"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
