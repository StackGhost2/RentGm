import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  currentUser,
  forgotPassword,
  login,
  logout,
  resendEmailVerification,
  register,
  resetPasswordWithToken,
  updatePassword,
  verifyEmail,
} from "./auth.controller.js";
import { requireAuthentication } from "./auth.middleware.js";

export const authRoutes = Router();

const loginLimiter = rateLimit({
  // Share the limit across login and registration to slow repeated credential attempts.
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

const passwordResetRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

const emailVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

const emailVerificationAttemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

authRoutes.post("/register", loginLimiter, register);
authRoutes.post("/login", loginLimiter, login);
authRoutes.post("/email/verify", emailVerificationAttemptLimiter, verifyEmail);
authRoutes.post("/email/resend", emailVerificationLimiter, resendEmailVerification);
authRoutes.post("/password/forgot", passwordResetRequestLimiter, forgotPassword);
authRoutes.post("/password/reset", passwordResetLimiter, resetPasswordWithToken);
authRoutes.get("/me", requireAuthentication, currentUser);
authRoutes.post("/password", requireAuthentication, updatePassword);
authRoutes.post("/logout", requireAuthentication, logout);
