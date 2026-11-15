import { Router } from "express";
import { requireAuthentication, requireRole } from "../auth/auth.middleware.js";
import {
  getAdminReports,
  getAdminUsers,
  getAdminVerifications,
  patchAdminUserStatus,
  patchReport,
  patchVerification,
  postReport,
  postVerification,
} from "./admin.controller.js";

export const adminRoutes = Router();

adminRoutes.use(requireAuthentication);
adminRoutes.get("/users", requireRole("ADMIN"), getAdminUsers);
adminRoutes.patch("/users/:id/status", requireRole("ADMIN"), patchAdminUserStatus);
adminRoutes.get("/verifications", requireRole("ADMIN"), getAdminVerifications);
adminRoutes.patch("/verifications/:id", requireRole("ADMIN"), patchVerification);
adminRoutes.get("/reports", requireRole("ADMIN"), getAdminReports);
adminRoutes.patch("/reports/:id", requireRole("ADMIN"), patchReport);
adminRoutes.post("/verifications", requireRole("PROVIDER"), postVerification);
adminRoutes.post("/reports", requireRole("CUSTOMER"), postReport);
