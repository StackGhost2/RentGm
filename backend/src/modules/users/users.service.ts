import { Prisma } from "../../generated/prisma/client.js";
import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";
import type { UserProfileUpdate } from "./users.schemas.js";

const profileSelect = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  location: true,
  bio: true,
} as const;

export const getUserProfile = (userId: string) =>
  getPrismaClient().user.findUnique({
    where: { id: userId },
    select: profileSelect,
  });

export const updateUserProfile = async (userId: string, profile: UserProfileUpdate) => {
  try {
    return await getPrismaClient().user.update({
      where: { id: userId },
      data: profile,
      select: profileSelect,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        throw new AppError("An account with this email already exists.", 409);
      }
      if (error.code === "P2025") {
        throw new AppError("User not found.", 404);
      }
    }
    throw error;
  }
};
