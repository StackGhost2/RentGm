import type { Response } from "express";

export interface UserEvent {
  type: "message.created";
  conversationId: string;
  messageId: string;
}

const subscribers = new Map<string, Set<Response>>();

export const subscribeUser = (userId: string, response: Response): (() => void) => {
  const userSubscribers = subscribers.get(userId) ?? new Set<Response>();
  userSubscribers.add(response);
  subscribers.set(userId, userSubscribers);

  return () => {
    userSubscribers.delete(response);
    if (userSubscribers.size === 0) subscribers.delete(userId);
  };
};

export const publishToUser = (userId: string, event: UserEvent): void => {
  const userSubscribers = subscribers.get(userId);
  if (!userSubscribers) return;

  const data = `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
  for (const response of userSubscribers) {
    if (response.writableEnded || response.destroyed) {
      userSubscribers.delete(response);
      continue;
    }
    response.write(data);
  }
  if (userSubscribers.size === 0) subscribers.delete(userId);
};

export const subscriberCount = (userId: string): number =>
  subscribers.get(userId)?.size ?? 0;
