const API_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export interface ConversationParticipant {
  id: string;
  fullName: string;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
  sender?: ConversationParticipant;
}

export interface ConversationSummary {
  id: string;
  customer: ConversationParticipant;
  provider: ConversationParticipant;
  property: {
    id: number;
    title: string;
    location: string;
    images: string[];
  };
  latestMessage: ConversationMessage | null;
  unreadCount: number;
  updatedAt: string;
}

export interface ConversationMessagePage {
  messages: ConversationMessage[];
  hasMore: boolean;
  nextCursor: string | null;
}

export interface MessageCreatedEvent {
  type: "message.created";
  conversationId: string;
  messageId: string;
}

export const subscribeToMessagingUpdates = (
  onMessageCreated: (event: MessageCreatedEvent) => Promise<void>,
  onRefresh: () => Promise<void>,
  onError: (error: Error) => void,
): (() => void) => {
  const source = new EventSource(`${API_URL}/api/events`, { withCredentials: true });
  const refresh = () => {
    void onRefresh().catch((error: unknown) => {
      onError(error instanceof Error ? error : new Error("Could not refresh conversations."));
    });
  };
  const onOpen = () => refresh();
  const onVisibilityChange = () => {
    if (document.visibilityState === "visible") refresh();
  };
  const onCreated = (event: Event) => {
    try {
      const payload: unknown = JSON.parse((event as MessageEvent<string>).data);
      if (
        typeof payload !== "object" ||
        payload === null ||
        !("type" in payload) ||
        payload.type !== "message.created" ||
        !("conversationId" in payload) ||
        typeof payload.conversationId !== "string" ||
        !("messageId" in payload) ||
        typeof payload.messageId !== "string"
      ) {
        throw new Error("The messaging event stream returned an invalid event.");
      }
      void onMessageCreated({
        type: "message.created",
        conversationId: payload.conversationId,
        messageId: payload.messageId,
      }).catch(onError);
    } catch (error: unknown) {
      onError(error instanceof Error ? error : new Error("Could not process messaging update."));
    }
  };

  source.addEventListener("open", onOpen);
  source.addEventListener("message.created", onCreated);
  document.addEventListener("visibilitychange", onVisibilityChange);
  return () => {
    source.removeEventListener("open", onOpen);
    source.removeEventListener("message.created", onCreated);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    source.close();
  };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const parseParticipant = (value: unknown): ConversationParticipant => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.fullName !== "string"
  ) {
    throw new Error("The messaging API returned an invalid participant.");
  }
  return { id: value.id, fullName: value.fullName };
};

const parseMessage = (value: unknown): ConversationMessage => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.conversationId !== "string" ||
    typeof value.senderId !== "string" ||
    typeof value.body !== "string" ||
    typeof value.createdAt !== "string"
  ) {
    throw new Error("The messaging API returned an invalid message.");
  }
  return {
    id: value.id,
    conversationId: value.conversationId,
    senderId: value.senderId,
    body: value.body,
    createdAt: value.createdAt,
    ...(value.sender ? { sender: parseParticipant(value.sender) } : {}),
  };
};

const parseConversation = (value: unknown): ConversationSummary => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !isRecord(value.property) ||
    !Number.isInteger(value.property.id) ||
    typeof value.property.title !== "string" ||
    typeof value.property.location !== "string" ||
    !Array.isArray(value.property.images) ||
    !value.property.images.every((image) => typeof image === "string") ||
    !Number.isInteger(value.unreadCount) ||
    typeof value.updatedAt !== "string"
  ) {
    throw new Error("The messaging API returned an invalid conversation.");
  }
  return {
    id: value.id,
    customer: parseParticipant(value.customer),
    provider: parseParticipant(value.provider),
    property: {
      id: Number(value.property.id),
      title: value.property.title,
      location: value.property.location,
      images: value.property.images,
    },
    latestMessage: value.latestMessage === null ? null : parseMessage(value.latestMessage),
    unreadCount: Number(value.unreadCount),
    updatedAt: value.updatedAt,
  };
};

const readErrorMessage = async (response: Response): Promise<string> => {
  try {
    const payload: unknown = await response.json();
    if (
      isRecord(payload) &&
      isRecord(payload.error) &&
      typeof payload.error.message === "string"
    ) {
      return payload.error.message;
    }
  } catch {
    return `Messaging request failed (${response.status}).`;
  }
  return `Messaging request failed (${response.status}).`;
};

const request = async (path: string, init?: RequestInit): Promise<unknown> => {
  const response = await fetch(`${API_URL}/api/conversations${path}`, {
    ...init,
    credentials: "same-origin",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
  if (response.status === 204) return null;
  return response.json() as Promise<unknown>;
};

export const fetchConversations = async (): Promise<ConversationSummary[]> => {
  const payload = await request("");
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error("The messaging API returned an invalid conversation list.");
  }
  return payload.data.map(parseConversation);
};

export const createConversation = async (
  propertyId: number,
  initialMessage: string,
): Promise<ConversationSummary> => {
  const payload = await request("", {
    method: "POST",
    body: JSON.stringify({ propertyId, initialMessage }),
  });
  if (!isRecord(payload) || !("data" in payload)) {
    throw new Error("The messaging API returned an invalid conversation.");
  }
  return parseConversation(payload.data);
};

export const markConversationRead = async (conversationId: string): Promise<void> => {
  await request(`/${encodeURIComponent(conversationId)}/read`, { method: "PATCH" });
};

export const fetchConversationMessages = async (
  conversationId: string,
  before?: string,
): Promise<ConversationMessagePage> => {
  const query = before ? `?before=${encodeURIComponent(before)}` : "";
  const payload = await request(`/${encodeURIComponent(conversationId)}/messages${query}`);
  if (
    !isRecord(payload) ||
    !isRecord(payload.data) ||
    !Array.isArray(payload.data.messages) ||
    typeof payload.data.hasMore !== "boolean" ||
    (typeof payload.data.nextCursor !== "string" && payload.data.nextCursor !== null)
  ) {
    throw new Error("The messaging API returned an invalid message list.");
  }
  return {
    messages: payload.data.messages.map(parseMessage),
    hasMore: payload.data.hasMore,
    nextCursor: payload.data.nextCursor,
  };
};

export const sendConversationMessage = async (
  conversationId: string,
  body: string,
): Promise<ConversationMessage> => {
  const payload = await request(`/${encodeURIComponent(conversationId)}/messages`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
  if (!isRecord(payload) || !("data" in payload)) {
    throw new Error("The messaging API returned an invalid message.");
  }
  return parseMessage(payload.data);
};
