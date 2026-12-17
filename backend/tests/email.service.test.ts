import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  sendEmail: vi.fn(),
  serverClient: vi.fn(),
}));

vi.mock("postmark", () => ({
  ServerClient: class {
    constructor(token: string) {
      mocks.serverClient(token);
    }

    sendEmail = mocks.sendEmail;
  },
}));

import { sendTransactionalEmail } from "../src/modules/auth/email.service.js";

describe("transactional email service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("POSTMARK_SERVER_TOKEN", "postmark-test-token");
    vi.stubEnv("POSTMARK_FROM_EMAIL", "RentGM <verify@example.com>");
    mocks.sendEmail.mockResolvedValue({ ErrorCode: 0, Message: "OK" });
  });

  it("sends transactional messages through Postmark", async () => {
    await sendTransactionalEmail({
      to: "user@example.com",
      subject: "Verify your account",
      text: "Your code is 123456.",
      html: "<p>Your code is 123456.</p>",
    });

    expect(mocks.serverClient).toHaveBeenCalledWith("postmark-test-token");
    expect(mocks.sendEmail).toHaveBeenCalledWith({
      From: "RentGM <verify@example.com>",
      To: "user@example.com",
      Subject: "Verify your account",
      TextBody: "Your code is 123456.",
      HtmlBody: "<p>Your code is 123456.</p>",
    });
  });

  it("returns a configuration error when Postmark is not configured", async () => {
    vi.stubEnv("POSTMARK_SERVER_TOKEN", "");

    await expect(sendTransactionalEmail({
      to: "user@example.com",
      subject: "Test",
      text: "Test",
      html: "<p>Test</p>",
    })).rejects.toMatchObject({ statusCode: 503 });

    expect(mocks.serverClient).not.toHaveBeenCalled();
  });

  it("logs provider rejection details without exposing them to the client", async () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.sendEmail.mockResolvedValue({
      ErrorCode: 10,
      Message: "Sender signature not confirmed",
    });

    await expect(sendTransactionalEmail({
      to: "user@example.com",
      subject: "Test",
      text: "Test",
      html: "<p>Test</p>",
    })).rejects.toThrow("Email delivery failed. Please try again later.");

    expect(logError).toHaveBeenCalledWith("Postmark email delivery failed", {
      errorCode: 10,
      message: "Sender signature not confirmed",
    });
    logError.mockRestore();
  });
});
