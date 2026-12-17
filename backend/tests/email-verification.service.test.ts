import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findUser: vi.fn(),
  createCode: vi.fn(),
  deleteCodes: vi.fn(),
  findCode: vi.fn(),
  updateUser: vi.fn(),
  transaction: vi.fn(),
  sendEmail: vi.fn(),
  hashCode: vi.fn(),
  verifyCode: vi.fn(),
}));

vi.mock("../src/db/prisma.js", () => ({
  getPrismaClient: () => ({
    user: { findUnique: mocks.findUser, update: mocks.updateUser },
    emailVerificationCode: {
      create: mocks.createCode,
      deleteMany: mocks.deleteCodes,
      findFirst: mocks.findCode,
    },
    $transaction: mocks.transaction,
  }),
}));

vi.mock("../src/modules/auth/email.service.js", () => ({
  sendTransactionalEmail: mocks.sendEmail,
}));

vi.mock("argon2", () => ({
  default: { hash: mocks.hashCode, verify: mocks.verifyCode },
}));

import {
  resendEmailVerificationCode,
  sendEmailVerificationCode,
  verifyEmailAddress,
} from "../src/modules/auth/emailVerification.service.js";

describe("email verification service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockResolvedValue([]);
    mocks.deleteCodes.mockResolvedValue({ count: 1 });
    mocks.createCode.mockResolvedValue({});
    mocks.sendEmail.mockResolvedValue(undefined);
    mocks.hashCode.mockResolvedValue("hashed-code");
    mocks.verifyCode.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("stores only a hash and emails a six-digit verification code", async () => {
    await sendEmailVerificationCode({
      id: "user-1",
      fullName: "Renter <Name>",
      email: "renter@example.com",
    });

    const saved = mocks.createCode.mock.calls[0][0];
    const email = mocks.sendEmail.mock.calls[0][0];
    const code = email.text.match(/\b(\d{6})\b/)?.[1];

    expect(code).toBeDefined();
    expect(mocks.hashCode).toHaveBeenCalledWith(code);
    expect(saved.data).toMatchObject({
      userId: "user-1",
      codeHash: "hashed-code",
    });
    expect(saved.data.expiresAt.getTime()).toBeGreaterThan(Date.now());
    expect(email.to).toBe("renter@example.com");
    expect(email.html).toContain("Renter &lt;Name&gt;");
    expect(mocks.sendEmail).toHaveBeenCalledOnce();
  });

  it("removes the pending code if delivery fails", async () => {
    mocks.sendEmail.mockRejectedValue(new Error("delivery failed"));

    await expect(sendEmailVerificationCode({
      id: "user-1",
      fullName: "Renter",
      email: "renter@example.com",
    })).rejects.toThrow("delivery failed");

    expect(mocks.deleteCodes).toHaveBeenCalledWith({ where: { userId: "user-1" } });
  });

  it("does not resend codes for unknown or already-active accounts", async () => {
    mocks.findUser.mockResolvedValue(null);
    await resendEmailVerificationCode("unknown@example.com");
    expect(mocks.sendEmail).not.toHaveBeenCalled();

    mocks.findUser.mockResolvedValue({
      id: "user-1",
      email: "renter@example.com",
      fullName: "Renter",
      accountStatus: "ACTIVE",
    });
    await resendEmailVerificationCode("renter@example.com");
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });

  it("consumes a valid code and activates the account in one transaction", async () => {
    const transactionClient = {
      emailVerificationCode: { deleteMany: mocks.deleteCodes },
      user: { update: mocks.updateUser },
    };
    mocks.findUser.mockResolvedValue({ id: "user-1", accountStatus: "PENDING" });
    mocks.findCode.mockResolvedValue({ id: "code-1", codeHash: "hashed-code" });
    mocks.transaction.mockImplementation(async (callback: unknown) => {
      if (typeof callback !== "function") throw new Error("Expected transaction callback.");
      return callback(transactionClient);
    });

    await verifyEmailAddress("renter@example.com", "012345");

    expect(mocks.verifyCode).toHaveBeenCalledWith("hashed-code", "012345");
    expect(mocks.deleteCodes).toHaveBeenCalledWith({
      where: { id: "code-1", expiresAt: { gt: expect.any(Date) } },
    });
    expect(mocks.updateUser).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { accountStatus: "ACTIVE" },
    });
  });
});
