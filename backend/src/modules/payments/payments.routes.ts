import { Router } from "express";
import { requireAuthentication, requireRole } from "../auth/auth.middleware.js";
import {
  getPaymentRequests,
  postPaymentCheckout,
  postPaymentRequest,
} from "./payments.controller.js";

export const paymentRequestsRoutes = Router();

paymentRequestsRoutes.use(requireAuthentication);
paymentRequestsRoutes.get("/", requireRole("CUSTOMER", "PROVIDER"), getPaymentRequests);
paymentRequestsRoutes.post("/", requireRole("PROVIDER"), postPaymentRequest);
paymentRequestsRoutes.post("/:id/checkout", requireRole("CUSTOMER"), postPaymentCheckout);
