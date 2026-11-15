import type { Request, RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import { subscribeUser } from "./eventBus.js";

const HEARTBEAT_INTERVAL_MS = 25_000;

export const streamEvents: RequestHandler = asyncHandler(async (request: Request, response) => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);

  response.status(200);
  response.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  response.flushHeaders();
  response.write("retry: 3000\n\n");

  const unsubscribe = subscribeUser(request.authUser.id, response);
  const heartbeat = setInterval(() => {
    if (!response.writableEnded && !response.destroyed) response.write(": heartbeat\n\n");
  }, HEARTBEAT_INTERVAL_MS);
  heartbeat.unref();

  response.on("close", () => {
    clearInterval(heartbeat);
    unsubscribe();
  });
});
