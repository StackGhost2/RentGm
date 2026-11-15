import { Router } from "express";
import { requireAuthentication } from "../auth/auth.middleware.js";
import { streamEvents } from "./events.controller.js";

export const eventsRoutes = Router();

eventsRoutes.get("/", requireAuthentication, streamEvents);
