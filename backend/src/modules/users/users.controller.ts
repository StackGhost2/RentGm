import type { Request, RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import { updateUserProfileSchema } from "./users.schemas.js";
import { getUserProfile, updateUserProfile } from "./users.service.js";

const getUserId = (request: Request): string => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);
  return request.authUser.id;
};

export const getMyProfile: RequestHandler = asyncHandler(async (request, response) => {
  const profile = await getUserProfile(getUserId(request));
  if (!profile) throw new AppError("User not found.", 404);
  response.json({ data: profile });
});

export const updateMyProfile: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = updateUserProfileSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Profile details are invalid.", 400);

  const profile = await updateUserProfile(getUserId(request), parsed.data);
  response.json({ data: profile });
});
