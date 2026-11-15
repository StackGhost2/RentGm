import type { Request, RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import {
  createViewingSchema,
  updateViewingStatusSchema,
  viewingIdSchema,
} from "./viewings.schemas.js";
import {
  changeViewingStatus,
  createViewingRequest,
  listViewingRequests,
} from "./viewings.service.js";

const getAuthenticatedUser = (request: Request) => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);
  return request.authUser;
};

const presentViewing = (
  viewing: Awaited<ReturnType<typeof createViewingRequest>>,
  role: "CUSTOMER" | "PROVIDER",
) => ({
  id: viewing.id,
  propertyId: viewing.property.id,
  property: viewing.property.title,
  location: viewing.property.location,
  image: viewing.property.images[0] ?? "",
  preferredAt: viewing.preferredAt.toISOString(),
  message: viewing.message,
  status: viewing.status,
  createdAt: viewing.createdAt.toISOString(),
  ...(role === "PROVIDER"
    ? {
        customer: viewing.customer.fullName,
        phone: viewing.customer.phone ?? "",
        initials: viewing.customer.fullName
          .split(/\s+/)
          .map((part) => part[0] ?? "")
          .join("")
          .slice(0, 2)
          .toUpperCase(),
      }
    : {}),
});

export const getViewings: RequestHandler = asyncHandler(async (request, response) => {
  const user = getAuthenticatedUser(request);
  if (user.role !== "CUSTOMER" && user.role !== "PROVIDER") {
    throw new AppError("You do not have permission to view requests.", 403);
  }
  const role = user.role;
  const viewings = await listViewingRequests(user.id, role);
  response.json({
    data: {
      viewings: viewings.map((viewing) => presentViewing(viewing, role)),
    },
  });
});

export const createViewing: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = createViewingSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Viewing request details are invalid.", 400);
  const user = getAuthenticatedUser(request);
  if (user.role !== "CUSTOMER") {
    throw new AppError("Only customers can request a viewing.", 403);
  }
  const viewing = await createViewingRequest(
    user.id,
    parsed.data.propertyId,
    new Date(parsed.data.preferredAt),
    parsed.data.message,
  );
  response.status(201).json({ data: { viewing: presentViewing(viewing, "CUSTOMER") } });
});

export const updateViewing: RequestHandler = asyncHandler(async (request, response) => {
  const parsedId = viewingIdSchema.safeParse(request.params.id);
  const parsedStatus = updateViewingStatusSchema.safeParse(request.body);
  if (!parsedId.success || !parsedStatus.success) {
    throw new AppError("Viewing update details are invalid.", 400);
  }
  const user = getAuthenticatedUser(request);
  if (user.role !== "CUSTOMER" && user.role !== "PROVIDER") {
    throw new AppError("You do not have permission to update requests.", 403);
  }
  const viewing = await changeViewingStatus(
    user.id,
    user.role,
    parsedId.data,
    parsedStatus.data.status,
  );
  response.json({
    data: {
      viewing: presentViewing(viewing, user.role),
    },
  });
});
