import { createServer, get, type IncomingMessage } from "node:http";
import { once } from "node:events";
import express from "express";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUserForSession: vi.fn(),
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  getUserForSession: mocks.getUserForSession,
}));

import { eventsRoutes } from "../src/modules/events/events.routes.js";
import { publishToUser, subscriberCount } from "../src/modules/events/eventBus.js";

const app = express();
app.use("/api/events", eventsRoutes);
const firstToken = "1".repeat(64);
const secondToken = "2".repeat(64);

const stream = async (port: number, token: string) => {
  const responsePromise = new Promise<IncomingMessage>((resolve, reject) => {
    const request = get({
      host: "127.0.0.1",
      port,
      path: "/api/events",
      headers: { Cookie: `rentgm_session=${token}` },
    }, resolve);
    request.on("error", reject);
  });
  const response = await responsePromise;
  const chunks: string[] = [];
  response.setEncoding("utf8");
  response.on("data", (chunk: string) => chunks.push(chunk));
  return { response, chunks };
};

describe("authenticated SSE HTTP stream", () => {
  let server: ReturnType<typeof createServer> | undefined;

  afterEach(async () => {
    if (server?.listening) {
      server.closeAllConnections();
      server.close();
      await once(server, "close");
    }
    server = undefined;
  });

  it("authenticates clients and sends events only to the matching user", async () => {
    mocks.getUserForSession.mockImplementation(async (token: string) => {
      if (token === firstToken) return {
        id: "stream-user-1",
        fullName: "User One",
        email: "one@example.com",
        phone: null,
        role: "CUSTOMER",
      };
      if (token === secondToken) return {
        id: "stream-user-2",
        fullName: "User Two",
        email: "two@example.com",
        phone: null,
        role: "PROVIDER",
      };
      return null;
    });

    server = createServer(app).listen(0, "127.0.0.1");
    await once(server, "listening");
    const port = (server.address() as AddressInfo).port;
    const first = await stream(port, firstToken);
    const second = await stream(port, secondToken);

    try {
      expect(first.response.statusCode).toBe(200);
      expect(first.response.headers["content-type"]).toContain("text/event-stream");
      expect(subscriberCount("stream-user-1")).toBe(1);
      expect(subscriberCount("stream-user-2")).toBe(1);

      publishToUser("stream-user-1", {
        type: "message.created",
        conversationId: "conversation-1",
        messageId: "message-1",
      });

      await vi.waitFor(() => expect(first.chunks.join("")).toContain('"messageId":"message-1"'));
      expect(second.chunks.join("")).not.toContain("message-1");

      const unauthorized = await new Promise<IncomingMessage>((resolve, reject) => {
        const request = get({
          host: "127.0.0.1",
          port,
          path: "/api/events",
        }, resolve);
        request.on("error", reject);
      });
      expect(unauthorized.statusCode).toBe(401);
      unauthorized.resume();
    } finally {
      first.response.destroy();
      second.response.destroy();
    }
  }, 10_000);
});
