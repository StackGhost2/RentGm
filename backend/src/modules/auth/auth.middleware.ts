import type { RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import { getUserForSession, type AuthUser } from "./auth.service.js";
import { clearSessionCookie, getSessionCookieToken } from "./auth.cookies.js";

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

export const requireAuthentication: RequestHandler = asyncHandler(async (request, _response, next) => {
  const token = getSessionCookieToken(request.headers.cookie);
  const user = await getUserForSession(token);
  if (!user) {
    clearSessionCookie(_response);
    throw new AppError("Authentication required.", 401);
  }

  // Downstream handlers use this database-verified identity for authorization.
  request.authUser = user;
  next();
});

// Apply after requireAuthentication to restrict an endpoint to one or more account roles.
export const requireRole = (...roles: AuthUser["role"][]): RequestHandler =>
  (request, _response, next) => {
    if (!request.authUser) {
      next(new AppError("Authentication required.", 401));
      return;
    }
    if (!roles.includes(request.authUser.role)) {
      next(new AppError("You do not have permission to perform this action.", 403));
      return;
    }
    next();
  };
