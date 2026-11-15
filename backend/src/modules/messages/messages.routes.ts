import { Router } from "express";
import { requireAuthentication, requireRole } from "../auth/auth.middleware.js";
import { getMessages, sendMessage } from "./messages.controller.js";

export const messagesRoutes = Router();

messagesRoutes.use(
  requireAuthentication,
  requireRole("CUSTOMER", "PROVIDER"),
);
messagesRoutes.get("/:conversationId/messages", getMessages);
messagesRoutes.post("/:conversationId/messages", sendMessage);
