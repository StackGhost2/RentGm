import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client.js";
import { z } from "zod";

const propertySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  description: z.string(),
  type: z.string(),
  price: z.number(),
  bedrooms: z.number().int(),
  bathrooms: z.number().int(),
  area: z.number(),
  location: z.string(),
  address: z.string(),
  furnished: z.string(),
  amenities: z.array(z.string()),
  images: z.array(z.string()),
  status: z.enum(["Active", "Pending", "Rejected", "Rented", "Inactive"]),
});

const legacyDatabaseSchema = z.object({
  providerDatabase: z.array(
    z.object({
      id: z.literal("current"),
      data: z.object({ properties: z.array(propertySchema) }),
    }),
  ).min(1),
});

const source = JSON.parse(
  readFileSync(new URL("../../db.json", import.meta.url), "utf8"),
) as unknown;
const { providerDatabase } = legacyDatabaseSchema.parse(source);
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL must be set before seeding the database.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

try {
  for (const property of providerDatabase[0].data.properties) {
    await prisma.property.upsert({
      where: { id: property.id },
      create: property,
      update: property,
    });
  }
  // Keep generated IDs above explicit IDs imported from the legacy listings.
  await prisma.$queryRaw`
    SELECT setval(
      '"Property_id_seq"',
      COALESCE((SELECT MAX("id") FROM "Property"), 0) + 1,
      false
    )
  `;
  console.info(`Seeded ${providerDatabase[0].data.properties.length} properties.`);
} finally {
  await prisma.$disconnect();
}