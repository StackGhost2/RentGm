import { Router } from "express";
import { getProperties } from "./properties.controller.js";

export const propertiesRoutes = Router();

propertiesRoutes.get("/", getProperties);
