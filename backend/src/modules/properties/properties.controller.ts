import type { RequestHandler } from "express";
import { asyncHandler } from "../../shared/asyncHandler.js";
import { listActiveProperties } from "./properties.service.js";

export const getProperties: RequestHandler = asyncHandler(async (_request, response) => {
  const properties = await listActiveProperties();
  response.json({ data: properties });
});
