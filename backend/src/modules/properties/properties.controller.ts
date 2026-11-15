import type { RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import {
  assignPropertyOwner,
  createOwnedProperty,
  deleteOwnedProperty,
  getActivePropertyById,
  getOwnedProperty,
  listActiveProperties,
  listPropertiesForAdmin,
  listOwnedProperties,
  updateAdminPropertyStatus,
  updateOwnedProperty,
  updateOwnedPropertyStatus,
} from "./properties.service.js";
import {
  assignPropertyOwnerSchema,
  createPropertySchema,
  updateAdminPropertyStatusSchema,
  propertyIdSchema,
  updateOwnedPropertyStatusSchema,
  updatePropertySchema,
} from "./properties.schemas.js";
import { uploadPropertyImageFiles } from "./propertyImages.service.js";

const getProviderId = (request: Parameters<RequestHandler>[0]): string => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);
  return request.authUser.id;
};

export const getProperties: RequestHandler = asyncHandler(async (_request, response) => {
  const properties = await listActiveProperties();
  response.json({ data: properties });
});

export const getPropertiesForAdmin: RequestHandler = asyncHandler(async (_request, response) => {
  response.json({ data: await listPropertiesForAdmin() });
});

export const updateAdminProperty: RequestHandler = asyncHandler(async (request, response) => {
  const parsedId = propertyIdSchema.safeParse(request.params.id);
  const parsedBody = updateAdminPropertyStatusSchema.safeParse(request.body);
  if (!parsedId.success || !parsedBody.success) {
    throw new AppError("Property moderation details are invalid.", 400);
  }

  const property = await updateAdminPropertyStatus(parsedId.data, parsedBody.data.status);
  response.json({ data: property });
});

export const getMyProperties: RequestHandler = asyncHandler(async (request, response) => {
  response.json({ data: await listOwnedProperties(getProviderId(request)) });
});

export const getMyProperty: RequestHandler = asyncHandler(async (request, response) => {
  const parsedId = propertyIdSchema.safeParse(request.params.id);
  if (!parsedId.success) throw new AppError("Property ID must be a positive integer.", 400);

  const property = await getOwnedProperty(getProviderId(request), parsedId.data);
  if (!property) throw new AppError("Property not found.", 404);
  response.json({ data: property });
});

export const uploadPropertyImages: RequestHandler = asyncHandler(async (request, response) => {
  const files = request.files;
  if (!Array.isArray(files) || files.length === 0) {
    throw new AppError("Select at least one property image.", 400);
  }

  const images = await uploadPropertyImageFiles(getProviderId(request), files);
  response.status(201).json({ data: { images } });
});

export const createProperty: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = createPropertySchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Property details are invalid.", 400);

  const property = await createOwnedProperty(getProviderId(request), parsed.data);
  response.status(201).json({ data: property });
});

export const updateProperty: RequestHandler = asyncHandler(async (request, response) => {
  const parsedId = propertyIdSchema.safeParse(request.params.id);
  const parsedBody = updatePropertySchema.safeParse(request.body);
  if (!parsedId.success || !parsedBody.success) {
    throw new AppError("Property update details are invalid.", 400);
  }

  const property = await updateOwnedProperty(
    getProviderId(request),
    parsedId.data,
    parsedBody.data,
  );
  response.json({ data: property });
});

export const updatePropertyStatus: RequestHandler = asyncHandler(async (request, response) => {
  const parsedId = propertyIdSchema.safeParse(request.params.id);
  const parsedBody = updateOwnedPropertyStatusSchema.safeParse(request.body);
  if (!parsedId.success || !parsedBody.success) {
    throw new AppError("Property status update details are invalid.", 400);
  }

  const property = await updateOwnedPropertyStatus(
    getProviderId(request),
    parsedId.data,
    parsedBody.data.status,
  );
  response.json({ data: property });
});

export const removeProperty: RequestHandler = asyncHandler(async (request, response) => {
  const parsedId = propertyIdSchema.safeParse(request.params.id);
  if (!parsedId.success) throw new AppError("Property ID must be a positive integer.", 400);

  await deleteOwnedProperty(getProviderId(request), parsedId.data);
  response.status(204).send();
});

export const getProperty: RequestHandler = asyncHandler(async (request, response) => {
  const parsedId = propertyIdSchema.safeParse(request.params.id);
  if (!parsedId.success) {
    throw new AppError("Property ID must be a positive integer.", 400);
  }

  const property = await getActivePropertyById(parsedId.data);
  if (!property) {
    throw new AppError("Property not found.", 404);
  }

  response.json({ data: property });
});

export const assignOwner: RequestHandler = asyncHandler(async (request, response) => {
  const parsedId = propertyIdSchema.safeParse(request.params.id);
  const parsedBody = assignPropertyOwnerSchema.safeParse(request.body);
  if (!parsedId.success || !parsedBody.success) {
    throw new AppError("Property owner assignment details are invalid.", 400);
  }

  const property = await assignPropertyOwner(parsedId.data, parsedBody.data.ownerEmail);
  response.json({ data: property });
});
