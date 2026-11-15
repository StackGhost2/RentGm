import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  assignPropertyOwner: vi.fn(),
  listOwnedProperties: vi.fn(),
  getOwnedProperty: vi.fn(),
  createOwnedProperty: vi.fn(),
  updateOwnedProperty: vi.fn(),
  updateOwnedPropertyStatus: vi.fn(),
  deleteOwnedProperty: vi.fn(),
  listPropertiesForAdmin: vi.fn(),
  updateAdminPropertyStatus: vi.fn(),
  getActivePropertyById: vi.fn(),
  getUserForSession: vi.fn(),
  listActiveProperties: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));

vi.mock("../src/modules/properties/properties.service.js", () => ({
  assignPropertyOwner: mocks.assignPropertyOwner,
  listOwnedProperties: mocks.listOwnedProperties,
  getOwnedProperty: mocks.getOwnedProperty,
  createOwnedProperty: mocks.createOwnedProperty,
  updateOwnedProperty: mocks.updateOwnedProperty,
  updateOwnedPropertyStatus: mocks.updateOwnedPropertyStatus,
  deleteOwnedProperty: mocks.deleteOwnedProperty,
  listPropertiesForAdmin: mocks.listPropertiesForAdmin,
  updateAdminPropertyStatus: mocks.updateAdminPropertyStatus,
  getActivePropertyById: mocks.getActivePropertyById,
  listActiveProperties: mocks.listActiveProperties,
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
const cookie = `rentgm_session=${"b".repeat(64)}`;

describe("property ownership API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lets an admin assign a property to a provider account", async () => {
    mocks.getUserForSession.mockResolvedValue(admin);
    mocks.assignPropertyOwner.mockResolvedValue({
      id: 7,
      title: "Apartment",
      ownerId: provider.id,
    });

    const response = await request(app)
      .patch("/api/properties/7/owner")
      .set("Cookie", cookie)
      .send({ ownerEmail: provider.email });

    expect(response.status).toBe(200);
    expect(response.body.data.ownerId).toBe(provider.id);
    expect(mocks.assignPropertyOwner).toHaveBeenCalledWith(7, provider.email);
  });

  it("rejects provider accounts attempting to assign properties", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);

    const response = await request(app)
      .patch("/api/properties/7/owner")
      .set("Cookie", cookie)
      .send({ ownerEmail: provider.email });

    expect(response.status).toBe(403);
    expect(mocks.assignPropertyOwner).not.toHaveBeenCalled();
  });
});
