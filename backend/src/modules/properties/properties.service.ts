import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";
import type {
  createPropertySchema,
  updatePropertySchema,
} from "./properties.schemas.js";
import type { z } from "zod";

type NewProperty = z.infer<typeof createPropertySchema>;
type PropertyUpdate = z.infer<typeof updatePropertySchema>;

export const listActiveProperties = () =>
  getPrismaClient().property.findMany({
    where: { status: "Active" },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

export const getActivePropertyById = (id: number) =>
  getPrismaClient().property.findFirst({
    // Keep unavailable listings inaccessible through the public details endpoint.
    where: { id, status: "Active" },
  });

export const listOwnedProperties = (ownerId: string) =>
  getPrismaClient().property.findMany({
    where: { ownerId, status: { not: "Deleted" } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

export const listPropertiesForAdmin = () =>
  getPrismaClient().property.findMany({
    where: { status: { not: "Deleted" } },
    include: {
      owner: { select: { fullName: true, email: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

export const getOwnedProperty = (ownerId: string, id: number) =>
  getPrismaClient().property.findFirst({
    where: { ownerId, id, status: { not: "Deleted" } },
  });

export const createOwnedProperty = (ownerId: string, property: NewProperty) =>
  getPrismaClient().property.create({
    // Never accept a client-supplied owner or status; moderation starts at Pending.
    data: { ...property, ownerId, status: "Pending" },
  });

export const updateOwnedProperty = async (
  ownerId: string,
  id: number,
  property: PropertyUpdate,
) => {
  const result = await getPrismaClient().property.updateMany({
    where: { id, ownerId, status: { not: "Deleted" } },
    data: property,
  });
  if (result.count !== 1) throw new AppError("Property not found.", 404);

  return getPrismaClient().property.findUniqueOrThrow({ where: { id } });
};

export const updateOwnedPropertyStatus = async (
  ownerId: string,
  id: number,
  status: "Inactive" | "Pending",
) => {
  // Providers may hide an active listing or resubmit an inactive/rejected one for review.
  const allowedCurrentStatuses = status === "Inactive"
    ? ["Active"]
    : ["Inactive", "Rejected"];
  const result = await getPrismaClient().property.updateMany({
    where: { id, ownerId, status: { in: allowedCurrentStatuses } },
    data: { status },
  });
  if (result.count !== 1) {
    throw new AppError("Property not found or that status change is not allowed.", 404);
  }

  return getPrismaClient().property.findUniqueOrThrow({ where: { id } });
};

export const updateAdminPropertyStatus = async (
  id: number,
  status: "Active" | "Rejected" | "Inactive",
) => {
  // Match the current status in the write itself so stale moderation actions cannot overwrite newer decisions.
  const allowedCurrentStatuses = status === "Active"
    ? ["Pending", "Rejected", "Inactive"]
    : status === "Rejected"
      ? ["Pending"]
      : ["Active"];
  const result = await getPrismaClient().property.updateMany({
    where: { id, status: { in: allowedCurrentStatuses } },
    data: { status },
  });
  if (result.count !== 1) {
    throw new AppError("Property not found or that status change is not allowed.", 404);
  }

  return getPrismaClient().property.findUniqueOrThrow({
    where: { id },
    include: { owner: { select: { fullName: true, email: true } } },
  });
};

export const deleteOwnedProperty = async (ownerId: string, id: number) => {
  const result = await getPrismaClient().property.updateMany({
    where: { id, ownerId, status: { not: "Deleted" } },
    // Retain foreign-key history from saved properties and viewing requests.
    data: { status: "Deleted" },
  });
  if (result.count !== 1) throw new AppError("Property not found.", 404);
};

export const assignPropertyOwner = async (propertyId: number, ownerEmail: string) => {
  const prisma = getPrismaClient();
  const owner = await prisma.user.findUnique({
    where: { email: ownerEmail },
    select: { id: true, role: true },
  });
  if (!owner || owner.role !== "PROVIDER") {
    throw new AppError("Provider account not found.", 404);
  }

  const updateResult = await prisma.property.updateMany({
    where: { id: propertyId },
    data: { ownerId: owner.id },
  });
  if (updateResult.count !== 1) throw new AppError("Property not found.", 404);

  return prisma.property.findUniqueOrThrow({
    where: { id: propertyId },
    select: { id: true, title: true, ownerId: true },
  });
};
