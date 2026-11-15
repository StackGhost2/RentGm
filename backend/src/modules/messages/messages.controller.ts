import type { Request, RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import {
  createMessageSchema,
  messageCursorSchema,
  messageRouteParamsSchema,
} from "./messages.schemas.js";
import { createMessage, listMessages } from "./messages.service.js";

const getIdentity = (request: Request) => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);
  return request.authUser;
};

export const getMessages: RequestHandler = asyncHandler(async (request, response) => {
  const user = getIdentity(request);
  const parsedParams = messageRouteParamsSchema.safeParse(request.params);
  const parsedCursor = messageCursorSchema.safeParse(request.query.before);
  if (!parsedParams.success || !parsedCursor.success) {
    throw new AppError("Message list details are invalid.", 400);
  }
  const result = await listMessages(
    user.id,
    user.role,
    parsedParams.data.conversationId,
    parsedCursor.data,
  );
  response.json({ data: result });
});

export const sendMessage: RequestHandler = asyncHandler(async (request, response) => {
  const user = getIdentity(request);
  const parsedParams = messageRouteParamsSchema.safeParse(request.params);
  const parsedBody = createMessageSchema.safeParse(request.body);
  if (!parsedParams.success || !parsedBody.success) {
    throw new AppError("Message details are invalid.", 400);
  }
  const message = await createMessage(
    user.id,
    user.role,
    parsedParams.data.conversationId,
    parsedBody.data.body,
  );
  response.status(201).json({ data: message });
});
