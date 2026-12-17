import { createHash, randomBytes } from "node:crypto";
import argon2 from "argon2";
import { Prisma } from "../../generated/prisma/client.js";
import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";
import { sendEmailVerificationCode } from "./emailVerification.service.js";
import type { LoginInput, RegisterInput } from "./auth.schemas.js";

const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "PROVIDER" | "ADMIN";
}

export interface CreatedSession {
  token: string;
  user: AuthUser;
  expiresAt: Date;
}

const toAuthUser = (user: AuthUser): AuthUser => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const createSession = async (user: AuthUser): Promise<CreatedSession> => {
  // Send the random token only to the browser; persist its hash for lookups and revocation.
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);

  await getPrismaClient().userSession.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt,
    },
  });

  return { token, user: toAuthUser(user), expiresAt };
};

export const registerUser = async (input: RegisterInput): Promise<void> => {
  const prisma = getPrismaClient();
  const passwordHash = await argon2.hash(input.password);
  let user: { id: string; fullName: string; email: string };

  try {
    user = await prisma.user.create({
      data: {
        fullName: input.fullName,
        email: input.email,
        phone: input.phone,
        passwordHash,
        role: input.role,
        accountStatus: "PENDING",
      },
      select: { id: true, fullName: true, email: true },
    });
  } catch (error) {
    // Convert the database's unique-email conflict into a useful client error.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError("An account with this email already exists.", 409);
    }
    throw error;
  }

  try {
    await sendEmailVerificationCode(user);
  } catch (error) {
    await prisma.user.delete({ where: { id: user.id } });
    throw error;
  }
};

export const loginUser = async (input: LoginInput): Promise<CreatedSession> => {
  const user = await getPrismaClient().user.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      passwordHash: true,
      accountStatus: true,
    },
  });

  // Use one response for unknown emails and incorrect passwords to avoid account discovery.
  if (!user || !(await argon2.verify(user.passwordHash, input.password))) {
    throw new AppError("Email or password is incorrect.", 401);
  }
  if (user.accountStatus === "PENDING") {
    throw new AppError("Verify your email address before signing in.", 403);
  }
  if (user.accountStatus !== "ACTIVE") {
    throw new AppError("This account is not active.", 403);
  }

  return createSession(user);
};

export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<CreatedSession> => {
  const prisma = getPrismaClient();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      passwordHash: true,
      accountStatus: true,
    },
  });
  if (!user || user.accountStatus !== "ACTIVE") {
    throw new AppError("This account is not active.", 403);
  }
  if (!(await argon2.verify(user.passwordHash, currentPassword))) {
    throw new AppError("Current password is incorrect.", 400);
  }

  const passwordHash = await argon2.hash(newPassword);
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
  await prisma.$transaction(async (transaction) => {
    await transaction.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
    await transaction.userSession.deleteMany({ where: { userId } });
    await transaction.userSession.create({
      data: { userId, tokenHash: hashToken(token), expiresAt },
    });
  });

  return { token, user: toAuthUser(user), expiresAt };
};

export const getUserForSession = async (token: string): Promise<AuthUser | null> => {
  const session = await getPrismaClient().userSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });

  if (!session) return null;
  if (session.expiresAt <= new Date()) {
    // Remove expired sessions when encountered rather than accepting them or requiring a cleanup job.
    await getPrismaClient().userSession.delete({ where: { id: session.id } });
    return null;
  }
  if (session.user.accountStatus !== "ACTIVE") {
    await getPrismaClient().userSession.deleteMany({ where: { userId: session.userId } });
    return null;
  }

  return toAuthUser(session.user);
};

export const deleteSession = async (token: string): Promise<void> => {
  await getPrismaClient().userSession.deleteMany({
    where: { tokenHash: hashToken(token) },
  });
};
