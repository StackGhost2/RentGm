import type { Response } from "express";
import { AppError } from "../../shared/AppError.js";

export const SESSION_COOKIE_NAME = "rentgm_session";
const isProduction = process.env.NODE_ENV === "production";

export const readSessionCookie = (cookieHeader: string | undefined): string | null => {
  const cookie = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`));
  const token = cookie?.slice(SESSION_COOKIE_NAME.length + 1);
  return token && /^[a-f0-9]{64}$/.test(token) ? token : null;
};

export const setSessionCookie = (response: Response, token: string, expiresAt: Date): void => {
  // HttpOnly keeps scripts from reading the token; Secure is enabled when served over HTTPS.
  const attributes = [
    `${SESSION_COOKIE_NAME}=${token}`,
    "Path=/",
    "HttpOnly",
    `SameSite=${isProduction ? "None" : "Lax"}`,
    `Expires=${expiresAt.toUTCString()}`,
  ];
  if (isProduction) attributes.push("Secure");
  response.append("Set-Cookie", attributes.join("; "));
};

export const clearSessionCookie = (response: Response): void => {
  const attributes = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    `SameSite=${isProduction ? "None" : "Lax"}`,
    "Max-Age=0",
  ];
  if (isProduction) attributes.push("Secure");
  response.append("Set-Cookie", attributes.join("; "));
};

export const getSessionCookieToken = (cookieHeader: string | undefined): string => {
  const token = readSessionCookie(cookieHeader);
  if (!token) throw new AppError("Authentication required.", 401);
  return token;
};
