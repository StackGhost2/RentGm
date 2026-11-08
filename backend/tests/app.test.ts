import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  listActiveProperties: vi.fn(),
}));

vi.mock("../src/modules/properties/properties.service.js", () => ({
  listActiveProperties: mocks.listActiveProperties,
}));

import app from "../src/app.js";

describe("properties API", () => {
  beforeEach(() => {
    mocks.listActiveProperties.mockReset();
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

  it("returns a JSON 404 for unknown routes", async () => {
    const response = await request(app).get("/api/not-a-route");

    expect(response.status).toBe(404);
    expect(response.body.error.message).toContain("Route not found");
  });
});
