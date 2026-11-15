import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  listActiveProperties: vi.fn(),
  getActivePropertyById: vi.fn(),
  assignPropertyOwner: vi.fn(),
  listOwnedProperties: vi.fn(),
  getOwnedProperty: vi.fn(),
  createOwnedProperty: vi.fn(),
  updateOwnedProperty: vi.fn(),
  updateOwnedPropertyStatus: vi.fn(),
  deleteOwnedProperty: vi.fn(),
  listPropertiesForAdmin: vi.fn(),
  updateAdminPropertyStatus: vi.fn(),
  queryRaw: vi.fn(),
}));

vi.mock("../src/db/prisma.js", () => ({
  getPrismaClient: () => ({ $queryRaw: mocks.queryRaw }),
}));

vi.mock("../src/modules/properties/properties.service.js", () => ({
  listActiveProperties: mocks.listActiveProperties,
  getActivePropertyById: mocks.getActivePropertyById,
  assignPropertyOwner: mocks.assignPropertyOwner,
  listOwnedProperties: mocks.listOwnedProperties,
  getOwnedProperty: mocks.getOwnedProperty,
  createOwnedProperty: mocks.createOwnedProperty,
  updateOwnedProperty: mocks.updateOwnedProperty,
  updateOwnedPropertyStatus: mocks.updateOwnedPropertyStatus,
  deleteOwnedProperty: mocks.deleteOwnedProperty,
  listPropertiesForAdmin: mocks.listPropertiesForAdmin,
  updateAdminPropertyStatus: mocks.updateAdminPropertyStatus,
}));

import app from "../src/app.js";

describe("properties API", () => {
  beforeEach(() => {
    mocks.listActiveProperties.mockReset();
    mocks.getActivePropertyById.mockReset();
    mocks.queryRaw.mockReset();
  });

  it("reports liveness without depending on the database", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
    expect(mocks.queryRaw).not.toHaveBeenCalled();
  });

  it("reports readiness when the database query succeeds", async () => {
    mocks.queryRaw.mockResolvedValue([{ "?column?": 1 }]);

    const response = await request(app).get("/ready");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      dependencies: { database: "ok" },
    });
    expect(mocks.queryRaw).toHaveBeenCalledOnce();
  });

  it("returns service unavailable and logs when the database is unreachable", async () => {
    mocks.queryRaw.mockRejectedValue(new Error("database unavailable"));

    const response = await request(app).get("/ready");

    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      status: "unavailable",
      dependencies: { database: "unavailable" },
    });
  });

  it("returns active properties from the service", async () => {
    const properties = [
      {
        id: 1,
        title: "Modern 2 Bedroom Apartment",
        description: "A modern apartment in Kotu.",
        type: "Apartment",
        price: 12000,
        bedrooms: 2,
        bathrooms: 2,
        area: 120,
        location: "Kotu, Kanifing",
        address: "Near Kotu Bridge",
        furnished: "Furnished",
        amenities: ["Parking", "Water"],
        images: ["https://example.com/property.jpg"],
        status: "Active",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    ];
    mocks.listActiveProperties.mockResolvedValue(properties);

    const response = await request(app).get("/api/properties");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: properties });
    expect(mocks.listActiveProperties).toHaveBeenCalledOnce();
  });

  it("returns an active property by ID", async () => {
    const property = {
      id: 1,
      title: "Modern 2 Bedroom Apartment",
      description: "A modern apartment in Kotu.",
      type: "Apartment",
      price: 12000,
      bedrooms: 2,
      bathrooms: 2,
      area: 120,
      location: "Kotu, Kanifing",
      address: "Near Kotu Bridge",
      furnished: "Furnished",
      amenities: ["Parking", "Water"],
      images: ["https://example.com/property.jpg"],
      status: "Active",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    mocks.getActivePropertyById.mockResolvedValue(property);

    const response = await request(app).get("/api/properties/1");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: property });
    expect(mocks.getActivePropertyById).toHaveBeenCalledWith(1);
  });

  it("rejects invalid property IDs", async () => {
    const response = await request(app).get("/api/properties/not-a-number");

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Property ID must be a positive integer.");
    expect(mocks.getActivePropertyById).not.toHaveBeenCalled();
  });

  it("returns 404 when an active property does not exist", async () => {
    mocks.getActivePropertyById.mockResolvedValue(null);

    const response = await request(app).get("/api/properties/999");

    expect(response.status).toBe(404);
    expect(response.body.error.message).toBe("Property not found.");
  });

  it("returns a JSON 404 for unknown routes", async () => {
    const response = await request(app).get("/api/not-a-route");

    expect(response.status).toBe(404);
    expect(response.body.error.message).toContain("Route not found");
  });
});
