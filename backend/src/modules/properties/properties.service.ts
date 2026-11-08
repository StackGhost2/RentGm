import { getPrismaClient } from "../../db/prisma.js";

export const listActiveProperties = () =>
  getPrismaClient().property.findMany({
    where: { status: "Active" },
    orderBy: { id: "asc" },
  });
