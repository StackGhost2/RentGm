import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  changeViewingStatus: vi.fn(),
  createViewingRequest: vi.fn(),
  getUserForSession: vi.fn(),
  listViewingRequests: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));

vi.mock("../src/modules/viewings/viewings.service.js", () => ({
  changeViewingStatus: mocks.changeViewingStatus,
  createViewingRequest: mocks.createViewingRequest,
  listViewingRequests: mocks.listViewingRequests,
}));

import { errorHandler } from "../src/middleware/errorHandler.js";
import { viewingsRoutes } from "../src/modules/viewings/viewings.routes.js";

const app = express();
app.use(express.json());
app.use("/api/viewings", viewingsRoutes);
app.use(errorHandler);

const customer = {
  id: "customer-1",
  fullName: "Fatou Jallow",
  email: "fatou@example.com",
  phone: "+2201234567",
  role: "CUSTOMER" as const,
};

const provider = {
  ...customer,
  id: "provider-1",
  role: "PROVIDER" as const,
};

const viewing = {
  id: "clviewingrequest123456789",
  propertyId: 7,
  property: { id: 7, title: "Apartment", location: "Kotu", images: ["image.jpg"] },
  customer,
  preferredAt: new Date("2027-01-10T12:00:00.000Z"),
  message: "Please call when you arrive.",
  status: "PENDING" as const,
  createdAt: new Date("2026-11-09T12:00:00.000Z"),
};

const cookie = `rentgm_session=${"a".repeat(64)}`;

describe("viewings API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a viewing request for the authenticated customer", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.createViewingRequest.mockResolvedValue(viewing);

    const response = await request(app)
      .post("/api/viewings")
      .set("Cookie", cookie)
      .send({
        propertyId: 7,
        preferredAt: "2027-01-10T12:00:00.000Z",
        message: "Please call when you arrive.",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.viewing).toMatchObject({
      id: viewing.id,
      propertyId: 7,
      status: "PENDING",
    });
    expect(response.body.data.viewing).not.toHaveProperty("customer");
    expect(mocks.createViewingRequest).toHaveBeenCalledWith(
      customer.id,
      7,
      new Date("2027-01-10T12:00:00.000Z"),
      "Please call when you arrive.",
    );
  });

  it("lists a provider's requests with customer contact details", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.listViewingRequests.mockResolvedValue([viewing]);

    const response = await request(app).get("/api/viewings").set("Cookie", cookie);

    expect(response.status).toBe(200);
    expect(response.body.data.viewings[0]).toMatchObject({
      customer: customer.fullName,
      phone: customer.phone,
      initials: "FJ",
    });
    expect(mocks.listViewingRequests).toHaveBeenCalledWith(provider.id, "PROVIDER");
  });

  it("does not allow providers to create customer viewing requests", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);

    const response = await request(app)
      .post("/api/viewings")
      .set("Cookie", cookie)
      .send({ propertyId: 7, preferredAt: "2027-01-10T12:00:00.000Z" });

    expect(response.status).toBe(403);
    expect(mocks.createViewingRequest).not.toHaveBeenCalled();
  });

  it("rejects malformed viewing requests", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);

    const response = await request(app)
      .post("/api/viewings")
      .set("Cookie", cookie)
      .send({ propertyId: -7, preferredAt: "tomorrow" });

    expect(response.status).toBe(400);
    expect(mocks.createViewingRequest).not.toHaveBeenCalled();
  });

  it("lets a provider update a viewing status", async () => {
    mocks.getUserForSession.mockResolvedValue(provider);
    mocks.changeViewingStatus.mockResolvedValue({ ...viewing, status: "CONFIRMED" });

    const response = await request(app)
      .patch(`/api/viewings/${viewing.id}/status`)
      .set("Cookie", cookie)
      .send({ status: "CONFIRMED" });

    expect(response.status).toBe(200);
    expect(response.body.data.viewing.status).toBe("CONFIRMED");
    expect(mocks.changeViewingStatus).toHaveBeenCalledWith(
      provider.id,
      "PROVIDER",
      viewing.id,
      "CONFIRMED",
    );
  });
});
