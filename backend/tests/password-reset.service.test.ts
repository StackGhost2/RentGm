import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findUser: vi.fn(),
  findResetToken: vi.fn(),
  deleteResetTokens: vi.fn(),
  createResetToken: vi.fn(),
  updateUser: vi.fn(),
  deleteSessions: vi.fn(),
  transaction: vi.fn(),
  sendEmail: vi.fn(),
  setApiKey: vi.fn(),
  hashPassword: vi.fn(),
}));

vi.mock("../src/db/prisma.js", () => ({
  getPrismaClient: () => ({
    user: { findUnique: mocks.findUser, update: mocks.updateUser },
    passwordResetToken: {
      findUnique: mocks.findResetToken,
      deleteMany: mocks.deleteResetTokens,
      create: mocks.createResetToken,
    },
    userSession: { deleteMany: mocks.deleteSessions },
    $transaction: mocks.transaction,
  }),
}));

vi.mock("@sendgrid/mail", () => ({
  default: { send: mocks.sendEmail, setApiKey: mocks.setApiKey },
}));

vi.mock("argon2", () => ({
  default: { hash: mocks.hashPassword },
}));

import { requestPasswordReset, resetPassword } from "../src/modules/auth/passwordReset.service.js";

describe("password reset service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("SENDGRID_API_KEY", "sendgrid-test-key");
    vi.stubEnv("SENDGRID_FROM_EMAIL", "no-reply@example.com");
    vi.stubEnv("FRONTEND_URL", "https://rentgm.example");
    mocks.transaction.mockResolvedValue([]);
    mocks.deleteResetTokens.mockResolvedValue({ count: 1 });
    mocks.updateUser.mockResolvedValue({});
    mocks.deleteSessions.mockResolvedValue({ count: 1 });
    mocks.hashPassword.mockResolvedValue("hashed-new-password");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("persists only a token hash and emails the matching reset link", async () => {
    mocks.findUser.mockResolvedValue({
      id: "user-1",
      email: "renter@example.com",
      fullName: "Renter <Name>",
    });

    await requestPasswordReset("renter@example.com");

    const savedToken = mocks.createResetToken.mock.calls[0][0];
    const email = mocks.sendEmail.mock.calls[0][0];
    const token = email.html.match(/token=([a-f0-9]{64})/)?.[1];

    expect(token).toBeDefined();
    expect(savedToken.data).toMatchObject({
      userId: "user-1",
      tokenHash: createHash("sha256").update(token!).digest("hex"),
    });
    expect(savedToken.data.expiresAt.getTime()).toBeGreaterThan(Date.now());
    expect(email.to).toBe("renter@example.com");
    expect(email.html).toContain("Renter &lt;Name&gt;");
    expect(email.html).toContain("https://rentgm.example/reset-password?token=");
    expect(mocks.sendEmail).toHaveBeenCalledOnce();
  });

  it("does not create or send a reset token for an unknown account", async () => {
    mocks.findUser.mockResolvedValue(null);

    await requestPasswordReset("unknown@example.com");

    expect(mocks.createResetToken).not.toHaveBeenCalled();
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });

  it("deletes and rejects expired reset tokens", async () => {
    mocks.findResetToken.mockResolvedValue({
      userId: "user-1",
      expiresAt: new Date(Date.now() - 1),
    });

    await expect(resetPassword("expired-token", "new-password-123"))
      .rejects.toThrow("invalid or has expired");

    expect(mocks.deleteResetTokens).toHaveBeenCalledWith({
      where: { tokenHash: createHash("sha256").update("expired-token").digest("hex") },
    });
    expect(mocks.hashPassword).not.toHaveBeenCalled();
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("consumes a valid token, changes the password, and revokes all sessions", async () => {
    const transactionClient = {
      passwordResetToken: { deleteMany: mocks.deleteResetTokens },
      user: { update: mocks.updateUser },
      userSession: { deleteMany: mocks.deleteSessions },
    };
    mocks.findResetToken.mockResolvedValue({
      userId: "user-1",
      expiresAt: new Date(Date.now() + 60_000),
    });
    mocks.transaction.mockImplementation(async (callback: unknown) => {
      if (typeof callback !== "function") throw new Error("Expected transaction callback.");
      return callback(transactionClient);
    });

    await resetPassword("valid-token", "new-password-123");

    expect(mocks.hashPassword).toHaveBeenCalledWith("new-password-123");
    expect(mocks.deleteResetTokens).toHaveBeenCalledWith({
      where: {
        tokenHash: createHash("sha256").update("valid-token").digest("hex"),
        expiresAt: { gt: expect.any(Date) },
      },
    });
    expect(mocks.updateUser).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { passwordHash: "hashed-new-password" },
    });
    expect(mocks.deleteSessions).toHaveBeenCalledWith({ where: { userId: "user-1" } });
  });

  it("does not change credentials if another request already consumed the token", async () => {
    const transactionClient = {
      passwordResetToken: { deleteMany: mocks.deleteResetTokens },
      user: { update: mocks.updateUser },
      userSession: { deleteMany: mocks.deleteSessions },
    };
    mocks.findResetToken.mockResolvedValue({
      userId: "user-1",
      expiresAt: new Date(Date.now() + 60_000),
    });
    mocks.deleteResetTokens.mockResolvedValue({ count: 0 });
    mocks.transaction.mockImplementation(async (callback: unknown) => {
      if (typeof callback !== "function") throw new Error("Expected transaction callback.");
      return callback(transactionClient);
    });

    await expect(resetPassword("consumed-token", "new-password-123"))
      .rejects.toThrow("invalid or has expired");

    expect(mocks.updateUser).not.toHaveBeenCalled();
    expect(mocks.deleteSessions).not.toHaveBeenCalled();
  });
});
