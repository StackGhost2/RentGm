import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";

export const listSavedPropertyIds = async (userId: string): Promise<number[]> => {
  const savedProperties = await getPrismaClient().savedProperty.findMany({
    where: { userId },
    select: { propertyId: true },
    orderBy: { createdAt: "desc" },
  });
  return savedProperties.map(({ propertyId }) => propertyId);
};

export const addSavedProperty = async (userId: string, propertyId: number): Promise<void> => {
  const prisma = getPrismaClient();
  const property = await prisma.property.findFirst({
    where: { id: propertyId, status: "Active" },
    select: { id: true },
  });
  if (!property) throw new AppError("Active property not found.", 404);

  await prisma.savedProperty.upsert({
    where: { userId_propertyId: { userId, propertyId } },
    create: { userId, propertyId },
    update: {},
  });
};

export const removeSavedProperty = async (userId: string, propertyId: number): Promise<void> => {
  await getPrismaClient().savedProperty.deleteMany({
    where: { userId, propertyId },
  });
};
