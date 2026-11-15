import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUserForSession: vi.fn(),
  getUserProfile: vi.fn(),
  updateUserProfile: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));

vi.mock("../src/modules/users/users.service.js", () => ({
  getUserProfile: mocks.getUserProfile,
  updateUserProfile: mocks.updateUserProfile,
}));

import { errorHandler } from "../src/middleware/errorHandler.js";
import { usersRoutes } from "../src/modules/users/users.routes.js";

const app = express();
app.use(express.json());
app.use("/api/users", usersRoutes);
app.use(errorHandler);

const customer = {
  id: "customer-1",
  fullName: "Fatou Jallow",
  email: "fatou@example.com",
  phone: "+220 1234567",
  role: "CUSTOMER" as const,
};
const cookie = `rentgm_session=${"c".repeat(64)}`;
const profile = {
  id: customer.id,
  fullName: customer.fullName,
  email: customer.email,
  phone: customer.phone,
  location: "Kololi",
  bio: "",
};

describe("user profile API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires authentication", async () => {
    const response = await request(app).get("/api/users/me");

    expect(response.status).toBe(401);
    expect(mocks.getUserProfile).not.toHaveBeenCalled();
  });

  it("returns only the authenticated user's profile", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.getUserProfile.mockResolvedValue(profile);

    const response = await request(app).get("/api/users/me").set("Cookie", cookie);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: profile });
    expect(mocks.getUserProfile).toHaveBeenCalledWith(customer.id);
  });

  it("updates allowed profile fields for the authenticated user", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.updateUserProfile.mockResolvedValue({
      ...profile,
      fullName: "Fatou Bah",
      email: "fatou.bah@example.com",
      location: "Kotu",
      bio: "I help customers find a home.",
    });

    const response = await request(app)
      .patch("/api/users/me")
      .set("Cookie", cookie)
      .send({
        fullName: " Fatou Bah ",
        email: "Fatou.Bah@Example.com",
        location: " Kotu ",
        bio: " I help customers find a home. ",
        role: "ADMIN",
      });

    expect(response.status).toBe(200);
    expect(response.body.data.role).toBeUndefined();
    expect(mocks.updateUserProfile).toHaveBeenCalledWith(customer.id, {
      fullName: "Fatou Bah",
      email: "fatou.bah@example.com",
      location: "Kotu",
      bio: "I help customers find a home.",
    });
  });

  it("rejects empty or invalid profile updates", async () => {
    mocks.getUserForSession.mockResolvedValue(customer);

    const empty = await request(app)
      .patch("/api/users/me")
      .set("Cookie", cookie)
      .send({});
    const invalid = await request(app)
      .patch("/api/users/me")
      .set("Cookie", cookie)
      .send({ email: "not-an-email" });
    const invalidBio = await request(app)
      .patch("/api/users/me")
      .set("Cookie", cookie)
      .send({ bio: "x".repeat(2001) });

    expect(empty.status).toBe(400);
    expect(invalid.status).toBe(400);
    expect(invalidBio.status).toBe(400);
    expect(mocks.updateUserProfile).not.toHaveBeenCalled();
  });

  it("reports when the requested email is already in use", async () => {
    const { AppError } = await import("../src/shared/AppError.js");
    mocks.getUserForSession.mockResolvedValue(customer);
    mocks.updateUserProfile.mockRejectedValue(
      new AppError("An account with this email already exists.", 409),
    );

    const response = await request(app)
      .patch("/api/users/me")
      .set("Cookie", cookie)
      .send({ email: "other@example.com" });

    expect(response.status).toBe(409);
    expect(response.body.error.message).toContain("already exists");
  });
});
