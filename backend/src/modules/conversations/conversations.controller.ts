import type { Request, RequestHandler } from "express";
import { AppError } from "../../shared/AppError.js";
import { asyncHandler } from "../../shared/asyncHandler.js";
import { conversationIdSchema, createConversationSchema } from "./conversations.schemas.js";
import {
  createConversation,
  getConversation,
  listConversations,
  markConversationRead,
} from "./conversations.service.js";

const getIdentity = (request: Request) => {
  if (!request.authUser) throw new AppError("Authentication required.", 401);
  return request.authUser;
};

export const getConversations: RequestHandler = asyncHandler(async (request, response) => {
  const user = getIdentity(request);
  response.json({ data: await listConversations(user.id, user.role) });
});

export const getConversationById: RequestHandler = asyncHandler(async (request, response) => {
  const user = getIdentity(request);
  const parsedId = conversationIdSchema.safeParse(request.params.id);
  if (!parsedId.success) throw new AppError("Conversation ID is invalid.", 400);
  response.json({ data: await getConversation(user.id, user.role, parsedId.data) });
});

export const startConversation: RequestHandler = asyncHandler(async (request, response) => {
  const user = getIdentity(request);
  if (user.role !== "CUSTOMER") throw new AppError("Only customers can start conversations.", 403);
  const parsedBody = createConversationSchema.safeParse(request.body);
  if (!parsedBody.success) throw new AppError("Conversation details are invalid.", 400);

  const result = await createConversation(
    user.id,
    parsedBody.data.propertyId,
    parsedBody.data.initialMessage,
  );
  response.status(result.created ? 201 : 200).json({ data: result.conversation });
});

export const markRead: RequestHandler = asyncHandler(async (request, response) => {
  const user = getIdentity(request);
  const parsedId = conversationIdSchema.safeParse(request.params.id);
  if (!parsedId.success) throw new AppError("Conversation ID is invalid.", 400);
  await markConversationRead(user.id, user.role, parsedId.data);
  response.status(204).end();
});
