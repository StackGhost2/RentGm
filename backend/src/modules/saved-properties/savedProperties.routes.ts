import { Router } from "express";
import { requireAuthentication, requireRole } from "../auth/auth.middleware.js";
import {
  getSavedProperties,
  saveProperty,
  unsaveProperty,
} from "./savedProperties.controller.js";

export const savedPropertiesRoutes = Router();

savedPropertiesRoutes.use(requireAuthentication, requireRole("CUSTOMER"));
savedPropertiesRoutes.get("/", getSavedProperties);
savedPropertiesRoutes.post("/", saveProperty);
savedPropertiesRoutes.delete("/:propertyId", unsaveProperty);
