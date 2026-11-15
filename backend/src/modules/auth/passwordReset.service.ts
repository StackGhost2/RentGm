import { createHash, randomBytes } from "node:crypto";
import argon2 from "argon2";
import sgMail from "@sendgrid/mail";
import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";

const RESET_TOKEN_LIFETIME_MS = 30 * 60 * 1000;

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const assertEmailDeliveryConfigured = () => {
  if (!process.env.SENDGRID_API_KEY || !process.env.SENDGRID_FROM_EMAIL) {
    throw new AppError("Password recovery is not configured.", 503);
  }
};

export const requestPasswordReset = async (email: string): Promise<void> => {
  assertEmailDeliveryConfigured();

  const prisma = getPrismaClient();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, fullName: true },
  });
  if (!user) return;

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_LIFETIME_MS);

  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    }),
  ]);

  const resetUrl = new URL(
    "/reset-password",
    process.env.FRONTEND_URL ?? "http://localhost:5173",
  );
  resetUrl.searchParams.set("token", token);
  sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

  try {
    await sgMail.send({
      to: user.email,
      from: process.env.SENDGRID_FROM_EMAIL!,
      subject: "Reset your RentGM password",
      text: `Hello ${user.fullName}, use this link to reset your RentGM password. It expires in 30 minutes: ${resetUrl.toString()}`,
      html: `<p>Hello ${escapeHtml(user.fullName)},</p><p>Use the link below to reset your RentGM password. It expires in 30 minutes.</p><p><a href="${escapeHtml(resetUrl.toString())}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
    });
  } catch (error) {
    await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
    throw error;
  }
};

const escapeHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const resetPassword = async (
  token: string,
  newPassword: string,
): Promise<void> => {
  const prisma = getPrismaClient();
  const tokenHash = hashToken(token);
  const now = new Date();
  const reset = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { userId: true, expiresAt: true },
  });

  if (!reset || reset.expiresAt <= now) {
    if (reset) {
      await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
    }
    throw new AppError("This password reset link is invalid or has expired.", 400);
  }

  const passwordHash = await argon2.hash(newPassword);
  await prisma.$transaction(async (transaction) => {
    const consumed = await transaction.passwordResetToken.deleteMany({
      where: { tokenHash, expiresAt: { gt: now } },
    });
    if (consumed.count !== 1) {
      throw new AppError("This password reset link is invalid or has expired.", 400);
    }

    await transaction.user.update({
      where: { id: reset.userId },
      data: { passwordHash },
    });
    await transaction.userSession.deleteMany({ where: { userId: reset.userId } });
    await transaction.passwordResetToken.deleteMany({ where: { userId: reset.userId } });
  });
};
