import type { RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import {
  clearSessionCookie,
  getSessionCookieToken,
  setSessionCookie,
} from "./auth.cookies.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resendEmailVerificationSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.schemas.js";
import { changePassword, deleteSession, loginUser, registerUser } from "./auth.service.js";
import {
  resendEmailVerificationCode,
  verifyEmailAddress,
} from "./emailVerification.service.js";
import { requestPasswordReset, resetPassword } from "./passwordReset.service.js";

export const register: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = registerSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Registration details are invalid.", 400);

  await registerUser(parsed.data);
  response.status(201).json({
    data: { message: "A verification code has been sent to your email address." },
  });
});

export const verifyEmail: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = verifyEmailSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Email verification details are invalid.", 400);

  await verifyEmailAddress(parsed.data.email, parsed.data.code);
  response.json({ data: { message: "Email verified. You can now sign in." } });
});

export const resendEmailVerification: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = resendEmailVerificationSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("A valid email address is required.", 400);

  await resendEmailVerificationCode(parsed.data.email);
  response.status(202).json({
    data: { message: "If the account needs verification, a new code will be sent." },
  });
});

export const login: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = loginSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Email or password is incorrect.", 401);

  const session = await loginUser(parsed.data);
  setSessionCookie(response, session.token, session.expiresAt);
  response.json({ data: { user: session.user } });
});

export const currentUser: RequestHandler = (request, response) => {
  response.json({ data: { user: request.authUser } });
};

export const updatePassword: RequestHandler = asyncHandler(async (request, response) => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);
  const parsed = changePasswordSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Password details are invalid.", 400);
  if (parsed.data.currentPassword === parsed.data.newPassword) {
    throw new AppError("New password must be different from the current password.", 400);
  }

  const session = await changePassword(
    request.authUser.id,
    parsed.data.currentPassword,
    parsed.data.newPassword,
  );
  setSessionCookie(response, session.token, session.expiresAt);
  response.json({ data: { user: session.user } });
});

export const forgotPassword: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = forgotPasswordSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("A valid email address is required.", 400);

  await requestPasswordReset(parsed.data.email);
  response.status(202).json({
    data: { message: "If an account exists for that email, password reset instructions will be sent." },
  });
});

export const resetPasswordWithToken: RequestHandler = asyncHandler(async (request, response) => {
  const parsed = resetPasswordSchema.safeParse(request.body);
  if (!parsed.success) throw new AppError("Password reset details are invalid.", 400);

  await resetPassword(parsed.data.token, parsed.data.newPassword);
  response.status(204).end();
});

export const logout: RequestHandler = asyncHandler(async (request, response) => {
  const token = getSessionCookieToken(request.headers.cookie);
  await deleteSession(token);
  clearSessionCookie(response);
  response.status(204).end();
});
