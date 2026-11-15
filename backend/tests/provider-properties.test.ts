import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createOwnedProperty: vi.fn(),
  deleteOwnedProperty: vi.fn(),
  getOwnedProperty: vi.fn(),
  getUserForSession: vi.fn(),
  listOwnedProperties: vi.fn(),
  updateOwnedProperty: vi.fn(),
  updateOwnedPropertyStatus: vi.fn(),
  uploadPropertyImageFiles: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));

vi.mock("../src/modules/properties/propertyImages.service.js", () => ({
  uploadPropertyImageFiles: mocks.uploadPropertyImageFiles,
}));

vi.mock("../src/modules/properties/properties.service.js", () => ({
  createOwnedProperty: mocks.createOwnedProperty,
  deleteOwnedProperty: mocks.deleteOwnedProperty,
  getOwnedProperty: mocks.getOwnedProperty,
  listOwnedProperties: mocks.listOwnedProperties,
  updateOwnedProperty: mocks.updateOwnedProperty,
  updateOwnedPropertyStatus: mocks.updateOwnedPropertyStatus,
  assignPropertyOwner: vi.fn(),
  getActivePropertyById: vi.fn(),
  listActiveProperties: vi.fn(),
}));

import { errorHandler } from "../src/middleware/errorHandler.js";
import { propertiesRoutes } from "../src/modules/properties/properties.routes.js";

const app = express();
app.use(express.json());
app.use("/api/properties", propertiesRoutes);
app.use(errorHandler);

const provider = {
  id: "provider-1",
  fullName: "Property Provider",
  email: "provider@example.com",
  phone: null,
  role: "PROVIDER" as const,
};
const customer = { ...provider, role: "CUSTOMER" as const };
const cookie = `rentgm_session=${"c".repeat(64)}`;

const validProperty = {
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
  images: ["https://example.com/property.jpg"],
};

describe("provider-owned properties API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires a signed-in provider to list their properties", async () => {
    mocks.getUserForSession.mockResolvedValue(null);
    const unauthenticated = await request(app).get("/api/properties/mine");
    expect(unauthenticated.status).toBe(401);

    mocks.getUserForSession.mockResolvedValue(customer);
    const customerResponse = await request(app)
      .get("/api/properties/mine")
      .set("Cookie", cookie);
    expect(customerResponse.status).toBe(403);
    expect(mocks.listOwnedProperties).not.toHaveBeenCalled();
  });

  it("lists only properties associated with the authenticated provider ID", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.listOwnedProperties.mockResolvedValue([{ id: 21, ...validProperty, status: "Pending" }]);

    const response = await request(app)
      .get("/api/properties/mine")
      .set("Cookie", cookie);

    expect(response.status).toBe(200);
    expect(response.body.data[0].id).toBe(21);
    expect(mocks.listOwnedProperties).toHaveBeenCalledWith(provider.id);
  });

  it("creates a pending listing owned by the authenticated provider", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.createOwnedProperty.mockResolvedValue({
      id: 21,
      ...validProperty,
      ownerId: provider.id,
      status: "Pending",
    });

    const response = await request(app)
      .post("/api/properties")
      .set("Cookie", cookie)
      .send(validProperty);

    expect(response.status).toBe(201);
    expect(response.body.data.status).toBe("Pending");
    expect(mocks.createOwnedProperty).toHaveBeenCalledWith(provider.id, validProperty);
  });

  it("rejects invalid listing data before calling the service", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    const response = await request(app)
      .post("/api/properties")
      .set("Cookie", cookie)
      .send({ ...validProperty, price: -1 });

    expect(response.status).toBe(400);
    expect(mocks.createOwnedProperty).not.toHaveBeenCalled();
  });

  it("uploads selected images only for authenticated providers", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.uploadPropertyImageFiles.mockResolvedValue(["https://res.cloudinary.com/rentgm/image.jpg"]);

    const response = await request(app)
      .post("/api/properties/images")
      .set("Cookie", cookie)
      .attach("images", Buffer.from("image"), {
        filename: "home.jpg",
        contentType: "image/jpeg",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.images).toEqual(["https://res.cloudinary.com/rentgm/image.jpg"]);
    expect(mocks.uploadPropertyImageFiles).toHaveBeenCalledWith(
      provider.id,
      expect.arrayContaining([expect.objectContaining({ originalname: "home.jpg" })]),
    );
  });

  it("rejects unsupported image formats and missing files", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    const unsupported = await request(app)
      .post("/api/properties/images")
      .set("Cookie", cookie)
      .attach("images", Buffer.from("file"), {
        filename: "script.svg",
        contentType: "image/svg+xml",
      });
    const missing = await request(app)
      .post("/api/properties/images")
      .set("Cookie", cookie);

    expect(unsupported.status).toBe(400);
    expect(missing.status).toBe(400);
    expect(mocks.uploadPropertyImageFiles).not.toHaveBeenCalled();
  });

  it("scopes detail, edit, status, and removal actions to the provider", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.getOwnedProperty.mockResolvedValue({ id: 21, ...validProperty, status: "Pending" });
    mocks.updateOwnedProperty.mockResolvedValue({ id: 21, ...validProperty, title: "Updated" });
    mocks.updateOwnedPropertyStatus.mockResolvedValue({ id: 21, ...validProperty, status: "Inactive" });
    mocks.deleteOwnedProperty.mockResolvedValue(undefined);

    const detail = await request(app)
      .get("/api/properties/mine/21")
      .set("Cookie", cookie);
    const update = await request(app)
      .patch("/api/properties/21")
      .set("Cookie", cookie)
      .send({ title: "Updated" });
    const status = await request(app)
      .patch("/api/properties/21/status")
      .set("Cookie", cookie)
      .send({ status: "Inactive" });
    const removal = await request(app)
      .delete("/api/properties/21")
      .set("Cookie", cookie);

    expect(detail.status).toBe(200);
    expect(update.status).toBe(200);
    expect(status.status).toBe(200);
    expect(removal.status).toBe(204);
    expect(mocks.getOwnedProperty).toHaveBeenCalledWith(provider.id, 21);
    expect(mocks.updateOwnedProperty).toHaveBeenCalledWith(provider.id, 21, { title: "Updated" });
    expect(mocks.updateOwnedPropertyStatus).toHaveBeenCalledWith(provider.id, 21, "Inactive");
    expect(mocks.deleteOwnedProperty).toHaveBeenCalledWith(provider.id, 21);
  });
});
