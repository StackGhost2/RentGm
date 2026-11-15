import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import type { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { publishToUser, subscribeUser, subscriberCount } from "../src/modules/events/eventBus.js";
import { streamEvents } from "../src/modules/events/events.controller.js";

const createResponse = () =>
  Object.assign(new PassThrough(), {
    status: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis(),
    flushHeaders: vi.fn(),
  }) as unknown as Response;

describe("server-sent events", () => {
  it("delivers events only to subscribers of the target user", () => {
    const first = createResponse();
    const second = createResponse();
    const firstChunks: string[] = [];
    const secondChunks: string[] = [];
    first.on("data", (chunk: Buffer) => firstChunks.push(chunk.toString()));
    second.on("data", (chunk: Buffer) => secondChunks.push(chunk.toString()));

    const unsubscribeFirst = subscribeUser("events-user-1", first);
    const unsubscribeSecond = subscribeUser("events-user-2", second);
    publishToUser("events-user-1", {
      type: "message.created",
      conversationId: "conversation-1",
      messageId: "message-1",
    });

    expect(firstChunks.join("")).toContain("event: message.created");
    expect(firstChunks.join("")).toContain('"messageId":"message-1"');
    expect(secondChunks).toEqual([]);

    unsubscribeFirst();
    unsubscribeSecond();
    expect(subscriberCount("events-user-1")).toBe(0);
    expect(subscriberCount("events-user-2")).toBe(0);
    first.destroy();
    second.destroy();
  });

  it("keeps a stream subscribed until its response closes", () => {
    const request = new EventEmitter() as Request;
    request.authUser = {
      id: "events-user-3",
      fullName: "Test User",
      email: "events@example.com",
      phone: null,
      role: "CUSTOMER",
    };
    const response = createResponse();

    streamEvents(request, response, vi.fn());
    expect(subscriberCount("events-user-3")).toBe(1);

    request.emit("close");
    expect(subscriberCount("events-user-3")).toBe(1);

    response.emit("close");
    expect(subscriberCount("events-user-3")).toBe(0);
    response.destroy();
  });

  it("rejects a stream without an authenticated user", async () => {
    const request = new EventEmitter() as Request;
    const response = createResponse();
    const next = vi.fn();

    streamEvents(request, response, next);
    await Promise.resolve();

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
    response.destroy();
  });
});
