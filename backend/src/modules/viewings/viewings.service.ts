import type { UserRole, ViewingStatus } from "../../generated/prisma/client.js";
import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";

const viewingDetails = {
  property: {
    select: { id: true, title: true, location: true, images: true },
  },
  customer: {
    select: { id: true, fullName: true, phone: true },
  },
} as const;

export const listViewingRequests = (userId: string, role: UserRole) =>
  getPrismaClient().viewingRequest.findMany({
    where: role === "CUSTOMER"
      ? { customerId: userId }
      : { property: { is: { ownerId: userId } } },
    include: viewingDetails,
    orderBy: [{ preferredAt: "asc" }, { createdAt: "desc" }],
  });

export const createViewingRequest = async (
  customerId: string,
  propertyId: number,
  preferredAt: Date,
  message: string,
) => {
  const prisma = getPrismaClient();
  const property = await prisma.property.findFirst({
    where: { id: propertyId, status: "Active", ownerId: { not: null } },
    select: { id: true },
  });
  if (!property) throw new AppError("Active property not found.", 404);
  if (preferredAt <= new Date()) {
    throw new AppError("Viewing time must be in the future.", 400);
  }

  return prisma.viewingRequest.create({
    data: { customerId, propertyId, preferredAt, message },
    include: viewingDetails,
  });
};

export const changeViewingStatus = async (
  userId: string,
  role: UserRole,
  viewingId: string,
  status: Exclude<ViewingStatus, "PENDING">,
) => {
  const isCustomerCancellation = role === "CUSTOMER" && status === "CANCELLED";
  const isProviderUpdate = role === "PROVIDER" &&
    (status === "CONFIRMED" || status === "REJECTED" || status === "COMPLETED");
  if (!isCustomerCancellation && !isProviderUpdate) {
    throw new AppError("You cannot make this viewing status change.", 403);
  }

  const allowedCurrentStatuses: ViewingStatus[] = status === "COMPLETED"
    ? ["CONFIRMED"]
    : ["PENDING"];
  if (isCustomerCancellation) allowedCurrentStatuses.push("CONFIRMED");

  const where = isCustomerCancellation
    ? { id: viewingId, customerId: userId, status: { in: allowedCurrentStatuses } }
    : {
        id: viewingId,
        status: { in: allowedCurrentStatuses },
        property: { is: { ownerId: userId } },
      };

  const result = await getPrismaClient().viewingRequest.updateMany({
    where,
    data: { status },
  });
  if (result.count !== 1) {
    throw new AppError("Viewing request not found or no longer available for this action.", 404);
  }

  return getPrismaClient().viewingRequest.findUniqueOrThrow({
    where: { id: viewingId },
    include: viewingDetails,
  });
};
