import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  changePassword: vi.fn(),
  deleteSession: vi.fn(),
  getUserForSession: vi.fn(),
  loginUser: vi.fn(),
  resendEmailVerificationCode: vi.fn(),
  requestPasswordReset: vi.fn(),
  registerUser: vi.fn(),
  resetPassword: vi.fn(),
  verifyEmailAddress: vi.fn(),
}));

// Keep route/middleware tests independent of the configured PostgreSQL database.
vi.mock("../src/modules/auth/auth.service.js", () => ({
  changePassword: mocks.changePassword,
  deleteSession: mocks.deleteSession,
  getUserForSession: mocks.getUserForSession,
  loginUser: mocks.loginUser,
  registerUser: mocks.registerUser,
}));

vi.mock("../src/modules/auth/passwordReset.service.js", () => ({
  requestPasswordReset: mocks.requestPasswordReset,
  resetPassword: mocks.resetPassword,
}));

vi.mock("../src/modules/auth/emailVerification.service.js", () => ({
  resendEmailVerificationCode: mocks.resendEmailVerificationCode,
  verifyEmailAddress: mocks.verifyEmailAddress,
}));

import { errorHandler } from "../src/middleware/errorHandler.js";
import { requireAuthentication, requireRole } from "../src/modules/auth/auth.middleware.js";
import { authRoutes } from "../src/modules/auth/auth.routes.js";

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);
app.get(
  "/api/provider-only",
  requireAuthentication,
  requireRole("PROVIDER"),
  (_request, response) => response.json({ data: "provider" }),
);
app.use(errorHandler);

const user = {
  id: "user-1",
  fullName: "Fatou Jallow",
  email: "fatou@example.com",
  phone: "+220 1234567",
  role: "CUSTOMER" as const,
};

describe("authentication API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers customers and asks them to verify their email before login", async () => {
    mocks.registerUser.mockResolvedValue(undefined);

    const response = await request(app).post("/api/auth/register").send({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      password: "a-strong-password",
      role: "CUSTOMER",
    });

    expect(response.status).toBe(201);
    expect(response.body.data.message).toContain("verification code");
    expect(response.headers["set-cookie"]).toBeUndefined();
    expect(mocks.registerUser).toHaveBeenCalledWith({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      password: "a-strong-password",
      role: "CUSTOMER",
    });
  });

  it("verifies an email with a six-digit code", async () => {
    mocks.verifyEmailAddress.mockResolvedValue(undefined);

    const response = await request(app)
      .post("/api/auth/email/verify")
      .send({ email: " FATOU@example.com ", code: "012345" });

    expect(response.status).toBe(200);
    expect(response.body.data.message).toContain("You can now sign in");
    expect(mocks.verifyEmailAddress).toHaveBeenCalledWith("fatou@example.com", "012345");
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("rejects malformed email verification codes", async () => {
    const response = await request(app)
      .post("/api/auth/email/verify")
      .send({ email: user.email, code: "123" });

    expect(response.status).toBe(400);
    expect(mocks.verifyEmailAddress).not.toHaveBeenCalled();
  });

  it("allows a user to request a replacement verification code", async () => {
    mocks.resendEmailVerificationCode.mockResolvedValue(undefined);

    const response = await request(app)
      .post("/api/auth/email/resend")
      .send({ email: user.email });

    expect(response.status).toBe(202);
    expect(mocks.resendEmailVerificationCode).toHaveBeenCalledWith(user.email);
  });

  it("does not allow public registration as an admin", async () => {
    const response = await request(app).post("/api/auth/register").send({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      password: "a-strong-password",
      role: "ADMIN",
    });

    expect(response.status).toBe(400);
    expect(mocks.registerUser).not.toHaveBeenCalled();
  });

  it("logs in with credentials and issues a session cookie", async () => {
    mocks.loginUser.mockResolvedValue({
      token: "d".repeat(64),
      user,
      expiresAt: new Date("2027-01-01T00:00:00.000Z"),
    });

    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: "a-strong-password",
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { user } });
    expect(response.headers["set-cookie"][0]).toContain("HttpOnly");
    expect(mocks.loginUser).toHaveBeenCalledWith({
      email: user.email,
      password: "a-strong-password",
    });
  });

  it("returns the authenticated user for a valid session cookie", async () => {
    mocks.getUserForSession.mockResolvedValue(user);

    const response = await request(app)
      .get("/api/auth/me")
      .set("Cookie", `rentgm_session=${"b".repeat(64)}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { user } });
    expect(mocks.getUserForSession).toHaveBeenCalledWith("b".repeat(64));
  });

  it("requires authentication and enforces the requested role", async () => {
    const cookie = `rentgm_session=${"c".repeat(64)}`;
    mocks.getUserForSession.mockResolvedValue(user);

    const response = await request(app).get("/api/provider-only").set("Cookie", cookie);

    expect(response.status).toBe(403);
    expect(response.body.error.message).toContain("permission");
  });

  it("rejects requests without a session cookie", async () => {
    const response = await request(app).get("/api/provider-only");

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required.");
  });

  it("deletes the current session on logout", async () => {
    const token = "e".repeat(64);
    mocks.getUserForSession.mockResolvedValue(user);
    mocks.deleteSession.mockResolvedValue(undefined);

    const response = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", `rentgm_session=${token}`);

    expect(response.status).toBe(204);
    expect(response.headers["set-cookie"][0]).toContain("Max-Age=0");
    expect(mocks.deleteSession).toHaveBeenCalledWith(token);
  });

  it("changes the authenticated user's password and rotates the session cookie", async () => {
    const token = "f".repeat(64);
    const nextToken = "1".repeat(64);
    mocks.getUserForSession.mockResolvedValue(user);
    mocks.changePassword.mockResolvedValue({
      token: nextToken,
      user,
      expiresAt: new Date("2027-01-01T00:00:00.000Z"),
    });

    const response = await request(app)
      .post("/api/auth/password")
      .set("Cookie", `rentgm_session=${token}`)
      .send({ currentPassword: "old-password", newPassword: "new-password-123" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { user } });
    expect(response.headers["set-cookie"][0]).toContain(`rentgm_session=${nextToken}`);
    expect(mocks.changePassword).toHaveBeenCalledWith(
      user.id,
      "old-password",
      "new-password-123",
    );
  });

  it("rejects malformed or unchanged password updates before calling the service", async () => {
    mocks.getUserForSession.mockResolvedValue(user);
    const cookie = `rentgm_session=${"2".repeat(64)}`;

    const tooShort = await request(app)
      .post("/api/auth/password")
      .set("Cookie", cookie)
      .send({ currentPassword: "old-password", newPassword: "short" });
    expect(tooShort.status).toBe(400);

    const unchanged = await request(app)
      .post("/api/auth/password")
      .set("Cookie", cookie)
      .send({ currentPassword: "same-password", newPassword: "same-password" });
    expect(unchanged.status).toBe(400);
    expect(mocks.changePassword).not.toHaveBeenCalled();
  });

  it("requires authentication to change a password", async () => {
    const response = await request(app)
      .post("/api/auth/password")
      .send({ currentPassword: "old-password", newPassword: "new-password-123" });

    expect(response.status).toBe(401);
    expect(mocks.changePassword).not.toHaveBeenCalled();
  });

  it("requests password recovery without revealing whether the email is registered", async () => {
    mocks.requestPasswordReset.mockResolvedValue(undefined);
    const response = await request(app)
      .post("/api/auth/password/forgot")
      .send({ email: "  FATOU@example.com " });

    expect(response.status).toBe(202);
    expect(response.body.data.message).toContain("If an account exists");
    expect(mocks.requestPasswordReset).toHaveBeenCalledWith("fatou@example.com");
  });

  it("rejects malformed password recovery requests", async () => {
    const response = await request(app)
      .post("/api/auth/password/forgot")
      .send({ email: "not-an-email" });

    expect(response.status).toBe(400);
    expect(mocks.requestPasswordReset).not.toHaveBeenCalled();
  });

  it("consumes a reset token through the password recovery endpoint", async () => {
    mocks.resetPassword.mockResolvedValue(undefined);
    const token = "a".repeat(64);
    const response = await request(app)
      .post("/api/auth/password/reset")
      .send({ token, newPassword: "new-password-123" });

    expect(response.status).toBe(204);
    expect(mocks.resetPassword).toHaveBeenCalledWith(token, "new-password-123");
  });

  it("rejects malformed password reset tokens", async () => {
    const response = await request(app)
      .post("/api/auth/password/reset")
      .send({ token: "invalid", newPassword: "new-password-123" });

    expect(response.status).toBe(400);
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });
});
