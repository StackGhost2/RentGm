import { Router } from "express";
import { requireAuthentication } from "../auth/auth.middleware.js";
import { getMyProfile, updateMyProfile } from "./users.controller.js";

export const usersRoutes = Router();

usersRoutes.use(requireAuthentication);
usersRoutes.get("/me", getMyProfile);
usersRoutes.patch("/me", updateMyProfile);
