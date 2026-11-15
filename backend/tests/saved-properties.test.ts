import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  addSavedProperty: vi.fn(),
  getUserForSession: vi.fn(),
  listSavedPropertyIds: vi.fn(),
  removeSavedProperty: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));

vi.mock("../src/modules/saved-properties/savedProperties.service.js", () => ({
  addSavedProperty: mocks.addSavedProperty,
  listSavedPropertyIds: mocks.listSavedPropertyIds,
  removeSavedProperty: mocks.removeSavedProperty,
}));

import { errorHandler } from "../src/middleware/errorHandler.js";
import { savedPropertiesRoutes } from "../src/modules/saved-properties/savedProperties.routes.js";

const app = express();
app.use(express.json());
app.use("/api/saved-properties", savedPropertiesRoutes);
app.use(errorHandler);

const customer = {
  id: "customer-1",
  fullName: "Fatou Jallow",
  email: "fatou@example.com",
  phone: null,
  role: "CUSTOMER" as const,
};

const provider = { ...customer, id: "provider-1", role: "PROVIDER" as const };
const cookie = `rentgm_session=${"f".repeat(64)}`;

describe("saved properties API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists only the authenticated customer's saved property IDs", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.listSavedPropertyIds.mockResolvedValue([12, 8]);

    const response = await request(app).get("/api/saved-properties").set("Cookie", cookie);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { propertyIds: [12, 8] } });
    expect(mocks.listSavedPropertyIds).toHaveBeenCalledWith(customer.id);
  });

  it("allows a customer to save a property", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.addSavedProperty.mockResolvedValue(undefined);

    const response = await request(app)
      .post("/api/saved-properties")
      .set("Cookie", cookie)
      .send({ propertyId: 12 });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ data: { propertyId: 12 } });
    expect(mocks.addSavedProperty).toHaveBeenCalledWith(customer.id, 12);
  });

  it("rejects malformed property IDs", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);

    const response = await request(app)
      .post("/api/saved-properties")
      .set("Cookie", cookie)
      .send({ propertyId: -1 });

    expect(response.status).toBe(400);
    expect(mocks.addSavedProperty).not.toHaveBeenCalled();
  });

  it("allows a customer to remove one of their saved properties", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.removeSavedProperty.mockResolvedValue(undefined);

    const response = await request(app)
      .delete("/api/saved-properties/12")
      .set("Cookie", cookie);

    expect(response.status).toBe(204);
    expect(mocks.removeSavedProperty).toHaveBeenCalledWith(customer.id, 12);
  });

  it("rejects non-customer roles", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);

    const response = await request(app)
      .get("/api/saved-properties")
      .set("Cookie", cookie);

    expect(response.status).toBe(403);
    expect(mocks.listSavedPropertyIds).not.toHaveBeenCalled();
  });

  it("requires a valid session", async () => {
    const response = await request(app).get("/api/saved-properties");

    expect(response.status).toBe(401);
    expect(mocks.listSavedPropertyIds).not.toHaveBeenCalled();
  });
});
