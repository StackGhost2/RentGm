import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  decideVerification: vi.fn(),
  getUserForSession: vi.fn(),
  listAdminReports: vi.fn(),
  listAdminUsers: vi.fn(),
  listAdminVerifications: vi.fn(),
  submitReport: vi.fn(),
  submitVerification: vi.fn(),
  updateAdminReport: vi.fn(),
  updateAdminUserStatus: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));
vi.mock("../src/modules/admin/admin.service.js", () => ({
  decideVerification: mocks.decideVerification,
  listAdminReports: mocks.listAdminReports,
  listAdminUsers: mocks.listAdminUsers,
  listAdminVerifications: mocks.listAdminVerifications,
  submitReport: mocks.submitReport,
  submitVerification: mocks.submitVerification,
  updateAdminReport: mocks.updateAdminReport,
  updateAdminUserStatus: mocks.updateAdminUserStatus,
}));

import { errorHandler } from "../src/middleware/errorHandler.js";
import { adminRoutes } from "../src/modules/admin/admin.routes.js";

const app = express();
app.use(express.json());
app.use("/api/admin", adminRoutes);
app.use(errorHandler);

const admin = {
  id: "admin-1",
  fullName: "RentGM Admin",
  email: "admin@example.com",
  phone: null,
  role: "ADMIN" as const,
};
const provider = { ...admin, id: "provider-1", role: "PROVIDER" as const };
const customer = { ...admin, id: "customer-1", role: "CUSTOMER" as const };
const cookie = `rentgm_session=${"d".repeat(64)}`;

describe("admin workflows API", () => {
  beforeEach(() => vi.clearAllMocks());

  it("protects user management and prevents non-admin access", async () => {
    expect((await request(app).get("/api/admin/users")).status).toBe(401);
    mocks.getUserForSession.mockResolvedValue(provider);
    expect((await request(app).get("/api/admin/users").set("Cookie", cookie)).status).toBe(403);

    mocks.getUserForSession.mockResolvedValue(admin);
    mocks.listAdminUsers.mockResolvedValue([]);
    const response = await request(app).get("/api/admin/users").set("Cookie", cookie);
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);
    expect(mocks.listAdminUsers).toHaveBeenCalledOnce();
  });

  it("updates account status through admin-only validation", async () => {
    mocks.getUserForSession.mockResolvedValue(admin);
    mocks.updateAdminUserStatus.mockResolvedValue({ id: "user-2", status: "Suspended" });
    const response = await request(app)
      .patch("/api/admin/users/user-2/status")
      .set("Cookie", cookie)
      .send({ status: "Suspended" });
    expect(response.status).toBe(200);
    expect(mocks.updateAdminUserStatus).toHaveBeenCalledWith("admin-1", "user-2", "Suspended");

    const invalid = await request(app)
      .patch("/api/admin/users/user-2/status")
      .set("Cookie", cookie)
      .send({ status: "Deleted" });
    expect(invalid.status).toBe(400);
  });

  it("allows providers to submit owned-property verifications but limits decisions to admins", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.submitVerification.mockResolvedValue({ id: "verification-1", status: "Pending" });
    const submitted = await request(app)
      .post("/api/admin/verifications")
      .set("Cookie", cookie)
      .send({ propertyId: 21, documents: ["Ownership proof"] });
    expect(submitted.status).toBe(201);
    expect(mocks.submitVerification).toHaveBeenCalledWith("provider-1", 21, ["Ownership proof"]);

    mocks.getUserForSession.mockResolvedValue(customer);
    expect((await request(app).get("/api/admin/verifications").set("Cookie", cookie)).status).toBe(403);
  });

  it("lets customers report active listings and admins decide reports", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.submitReport.mockResolvedValue({ id: "report-1", reference: "RPT-1", status: "Open" });
    const submitted = await request(app)
      .post("/api/admin/reports")
      .set("Cookie", cookie)
      .send({
        propertyId: 21,
        reason: "Suspected scam",
        description: "The listed details appear to be misleading.",
      });
    expect(submitted.status).toBe(201);
    expect(mocks.submitReport).toHaveBeenCalledWith(
      "customer-1",
      "Suspected scam",
      "The listed details appear to be misleading.",
      21,
    );

    mocks.getUserForSession.mockResolvedValue(admin);
    mocks.updateAdminReport.mockResolvedValue({ id: "report-1", status: "Resolved" });
    const decision = await request(app)
      .patch("/api/admin/reports/report-1")
      .set("Cookie", cookie)
      .send({ status: "Resolved", adminNote: "Reviewed." });
    expect(decision.status).toBe(200);
    expect(mocks.updateAdminReport).toHaveBeenCalledWith("report-1", "Resolved", "Reviewed.");
  });
});
