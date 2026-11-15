import { Router } from "express";
import express from "express";
import multer from "multer";
import { AppError } from "../../shared/AppError.js";
import { requireAuthentication, requireRole } from "../auth/auth.middleware.js";
import {
  assignOwner,
  createProperty,
  getMyProperties,
  getMyProperty,
  getProperties,
  getPropertiesForAdmin,
  getProperty,
  removeProperty,
  updateProperty,
  updateAdminProperty,
  updatePropertyStatus,
  uploadPropertyImages,
} from "./properties.controller.js";

export const propertiesRoutes = Router();

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 5, fileSize: 6 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.mimetype)) {
      callback(new AppError("Images must be JPG, PNG, WEBP, or AVIF files.", 400));
      return;
    }
    callback(null, true);
  },
}).array("images", 5);

const handleImageUpload: express.RequestHandler = (request, response, next) => {
  imageUpload(request, response, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      next(new AppError("Choose up to 5 images, each no larger than 6 MB.", status));
      return;
    }
    next(error);
  });
};

propertiesRoutes.use(express.json({ limit: "1mb" }));

propertiesRoutes.get("/", getProperties);
propertiesRoutes.get(
  "/admin",
  requireAuthentication,
  requireRole("ADMIN"),
  getPropertiesForAdmin,
);
propertiesRoutes.patch(
  "/:id/admin-status",
  requireAuthentication,
  requireRole("ADMIN"),
  updateAdminProperty,
);
propertiesRoutes.get(
  "/mine",
  requireAuthentication,
  requireRole("PROVIDER"),
  getMyProperties,
);
propertiesRoutes.post(
  "/images",
  requireAuthentication,
  requireRole("PROVIDER"),
  handleImageUpload,
  uploadPropertyImages,
);
propertiesRoutes.get(
  "/mine/:id",
  requireAuthentication,
  requireRole("PROVIDER"),
  getMyProperty,
);
propertiesRoutes.post(
  "/",
  requireAuthentication,
  requireRole("PROVIDER"),
  createProperty,
);
propertiesRoutes.patch(
  "/:id/status",
  requireAuthentication,
  requireRole("PROVIDER"),
  updatePropertyStatus,
);
propertiesRoutes.patch(
  "/:id",
  requireAuthentication,
  requireRole("PROVIDER"),
  updateProperty,
);
propertiesRoutes.delete(
  "/:id",
  requireAuthentication,
  requireRole("PROVIDER"),
  removeProperty,
);
propertiesRoutes.patch(
  "/:id/owner",
  requireAuthentication,
  requireRole("ADMIN"),
  assignOwner,
);
propertiesRoutes.get("/:id", getProperty);
