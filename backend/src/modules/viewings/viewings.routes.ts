import { Router } from "express";
import { requireAuthentication, requireRole } from "../auth/auth.middleware.js";
import {
  createViewing,
  getViewings,
  updateViewing,
} from "./viewings.controller.js";

export const viewingsRoutes = Router();

viewingsRoutes.use(requireAuthentication);
viewingsRoutes.get("/", requireRole("CUSTOMER", "PROVIDER"), getViewings);
viewingsRoutes.post("/", requireRole("CUSTOMER"), createViewing);
viewingsRoutes.patch("/:id/status", requireRole("CUSTOMER", "PROVIDER"), updateViewing);
