import { Router } from "express";
import { requireAuthentication, requireRole } from "../auth/auth.middleware.js";
import {
  getConversationById,
  getConversations,
  markRead,
  startConversation,
} from "./conversations.controller.js";

export const conversationsRoutes = Router();

conversationsRoutes.use(requireAuthentication, requireRole("CUSTOMER", "PROVIDER"));
conversationsRoutes.get("/", getConversations);
conversationsRoutes.post("/", requireRole("CUSTOMER"), startConversation);
conversationsRoutes.get("/:id", getConversationById);
conversationsRoutes.patch("/:id/read", markRead);
