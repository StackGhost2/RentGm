import express from "express";
import helmet from "helmet";
import cors from "cors";
import { pinoHttp } from "pino-http";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { liveness, readiness } from "./modules/health/health.controller.js";
import { modemPayWebhook } from "./modules/payments/payments.controller.js";
import { paymentRequestsRoutes } from "./modules/payments/payments.routes.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { adminRoutes } from "./modules/admin/admin.routes.js";
import { conversationsRoutes } from "./modules/conversations/conversations.routes.js";
import { eventsRoutes } from "./modules/events/events.routes.js";
import { messagesRoutes } from "./modules/messages/messages.routes.js";
import { propertiesRoutes } from "./modules/properties/properties.routes.js";
import { savedPropertiesRoutes } from "./modules/saved-properties/savedProperties.routes.js";
import { usersRoutes } from "./modules/users/users.routes.js";
import { viewingsRoutes } from "./modules/viewings/viewings.routes.js";

const app = express();


app.use(cors({
  origin: process.env.FRONTEND_URL, // e.g. https://rentgm.example
  credentials: true,
}));
app.use(helmet());
app.use(pinoHttp());

app.get("/health", liveness);
app.get("/ready", readiness);

app.post(
  "/api/modempay/webhook",
  express.raw({ type: "application/json", limit: "1mb" }),
  modemPayWebhook,
);
app.use("/api/properties", propertiesRoutes);
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/events", eventsRoutes);
app.use("/api/conversations", conversationsRoutes);
app.use("/api/conversations", messagesRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/saved-properties", savedPropertiesRoutes);
app.use("/api/viewings", viewingsRoutes);
app.use("/api/payment-requests", paymentRequestsRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
