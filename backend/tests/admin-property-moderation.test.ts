import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUserForSession: vi.fn(),
  listPropertiesForAdmin: vi.fn(),
  updateAdminPropertyStatus: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));

vi.mock("../src/modules/properties/properties.service.js", () => ({
  listPropertiesForAdmin: mocks.listPropertiesForAdmin,
  updateAdminPropertyStatus: mocks.updateAdminPropertyStatus,
  assignPropertyOwner: vi.fn(),
  createOwnedProperty: vi.fn(),
  deleteOwnedProperty: vi.fn(),
  getActivePropertyById: vi.fn(),
  getOwnedProperty: vi.fn(),
  listActiveProperties: vi.fn(),
  listOwnedProperties: vi.fn(),
  updateOwnedProperty: vi.fn(),
  updateOwnedPropertyStatus: vi.fn(),
}));

import { errorHandler } from "../src/middleware/errorHandler.js";
import { propertiesRoutes } from "../src/modules/properties/properties.routes.js";

const app = express();
app.use(express.json());
app.use("/api/properties", propertiesRoutes);
app.use(errorHandler);

const admin = {
  id: "admin-1",
  fullName: "RentGM Admin",
  email: "admin@example.com",
  phone: null,
  role: "ADMIN" as const,
};
const provider = { ...admin, role: "PROVIDER" as const };
const cookie = `rentgm_session=${"d".repeat(64)}`;
const property = {
  id: 21,
  title: "Apartment in Kotu",
  description: "A comfortable rental property.",
  type: "Apartment",
  price: 12000,
  bedrooms: 2,
  bathrooms: 1,
  area: 90,
  location: "Kotu",
  address: "Near Kotu Bridge",
  furnished: "Furnished",
  amenities: ["Parking"],
  images: [],
  status: "Pending",
  createdAt: new Date("2026-11-09T12:00:00.000Z"),
  owner: { fullName: "Property Provider", email: "provider@example.com" },
};

describe("admin property moderation API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires an authenticated admin to list moderation records", async () => {
    mocks.getUserForSession.mockResolvedValue(null);
    const unauthenticated = await request(app).get("/api/properties/admin");
    expect(unauthenticated.status).toBe(401);

    mocks.getUserForSession.mockResolvedValue(provider);
    const providerResponse = await request(app)
      .get("/api/properties/admin")
      .set("Cookie", cookie);
    expect(providerResponse.status).toBe(403);
    expect(mocks.listPropertiesForAdmin).not.toHaveBeenCalled();
  });

  it("returns PostgreSQL listings with their assigned owner", async () => {
    mocks.getUserForSession.mockResolvedValue(admin);
    mocks.listPropertiesForAdmin.mockResolvedValue([property]);

    const response = await request(app)
      .get("/api/properties/admin")
      .set("Cookie", cookie);

    expect(response.status).toBe(200);
    expect(response.body.data[0].owner.email).toBe("provider@example.com");
    expect(mocks.listPropertiesForAdmin).toHaveBeenCalledOnce();
  });

  it("lets admins approve, reject, or deactivate using allowed status values", async () => {
    mocks.getUserForSession.mockResolvedValue(admin);
    mocks.updateAdminPropertyStatus.mockResolvedValue({ ...property, status: "Active" });

    const response = await request(app)
      .patch("/api/properties/21/admin-status")
      .set("Cookie", cookie)
      .send({ status: "Active" });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("Active");
    expect(mocks.updateAdminPropertyStatus).toHaveBeenCalledWith(21, "Active");
  });

  it("rejects provider status escalation and invalid moderation statuses", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    const providerResponse = await request(app)
      .patch("/api/properties/21/admin-status")
      .set("Cookie", cookie)
      .send({ status: "Active" });
    expect(providerResponse.status).toBe(403);

    mocks.getUserForSession.mockResolvedValue(admin);
    const invalidStatus = await request(app)
      .patch("/api/properties/21/admin-status")
      .set("Cookie", cookie)
      .send({ status: "Deleted" });
    expect(invalidStatus.status).toBe(400);
    expect(mocks.updateAdminPropertyStatus).not.toHaveBeenCalled();
  });
});
