import { randomInt } from "node:crypto";
import argon2 from "argon2";
import { getPrismaClient } from "../../db/prisma.js";
import { AppError } from "../../shared/AppError.js";
import { sendTransactionalEmail } from "./email.service.js";

const CODE_LIFETIME_MS = 10 * 60 * 1000;

const escapeHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const issueVerificationCode = async (
  user: { id: string; email: string; fullName: string },
): Promise<void> => {
  const prisma = getPrismaClient();
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const codeHash = await argon2.hash(code);
  const expiresAt = new Date(Date.now() + CODE_LIFETIME_MS);

  await prisma.$transaction([
    prisma.emailVerificationCode.deleteMany({ where: { userId: user.id } }),
    prisma.emailVerificationCode.create({
      data: { userId: user.id, codeHash, expiresAt },
    }),
  ]);

  try {
    await sendTransactionalEmail({
      to: user.email,
      subject: "Verify your RentGM account",
      text: `Hello ${user.fullName}, your RentGM verification code is ${code}. It expires in 10 minutes.`,
      html: `<p>Hello ${escapeHtml(user.fullName)},</p><p>Your RentGM verification code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:6px">${code}</p><p>This code expires in 10 minutes. If you did not create a RentGM account, you can ignore this email.</p>`,
    });
  } catch (error) {
    await prisma.emailVerificationCode.deleteMany({ where: { userId: user.id } });
    throw error;
  }
};

export const sendEmailVerificationCode = issueVerificationCode;

export const resendEmailVerificationCode = async (email: string): Promise<void> => {
  const user = await getPrismaClient().user.findUnique({
    where: { email },
    select: { id: true, email: true, fullName: true, accountStatus: true },
  });
  if (!user || user.accountStatus !== "PENDING") return;
  await issueVerificationCode(user);
};

export const verifyEmailAddress = async (email: string, code: string): Promise<void> => {
  const prisma = getPrismaClient();
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, accountStatus: true },
  });
  if (!user || user.accountStatus !== "PENDING") {
    throw new AppError("The verification code is invalid or has expired.", 400);
  }

  const verification = await prisma.emailVerificationCode.findFirst({
    where: { userId: user.id, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: { id: true, codeHash: true },
  });
  if (!verification || !(await argon2.verify(verification.codeHash, code))) {
    throw new AppError("The verification code is invalid or has expired.", 400);
  }

  await prisma.$transaction(async (transaction) => {
    const consumed = await transaction.emailVerificationCode.deleteMany({
      where: { id: verification.id, expiresAt: { gt: new Date() } },
    });
    if (consumed.count !== 1) {
      throw new AppError("The verification code is invalid or has expired.", 400);
    }

    await transaction.user.update({
      where: { id: user.id },
      data: { accountStatus: "ACTIVE" },
    });
  });
};
