import type { Request, RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import { savePropertySchema, savedPropertyIdSchema } from "./savedProperties.schemas.js";
import {
  addSavedProperty,
  listSavedPropertyIds,
  removeSavedProperty,
} from "./savedProperties.service.js";

const getUserId = (request: Request): string => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);
  return request.authUser.id;
};

export const getSavedProperties: RequestHandler = asyncHandler(async (request, response) => {
  const propertyIds = await listSavedPropertyIds(getUserId(request));
  response.json({ data: { propertyIds } });
});

export const saveProperty: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = savePropertySchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Property ID must be a positive integer.", 400);

  await addSavedProperty(getUserId(request), parsed.data.propertyId);
  response.status(201).json({ data: { propertyId: parsed.data.propertyId } });
});

export const unsaveProperty: RequestHandler = asyncHandler(async (request, response) => {
  const parsedId = savedPropertyIdSchema.safeParse(request.params.propertyId);
  if (!parsedId.success) throw new AppError("Property ID must be a positive integer.", 400);

  await removeSavedProperty(getUserId(request), parsedId.data);
  response.status(204).end();
});
