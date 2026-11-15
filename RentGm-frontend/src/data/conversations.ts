import { useSyncExternalStore } from "react";
import type { DemoSession } from "./demoSession";
import {
  fetchConversations,
  type ConversationSummary,
} from "../services/messagingApi";

let currentConversations: ConversationSummary[] = [];

const notifyConversationsChange = () => {
  window.dispatchEvent(new Event("rentgm-conversations-change"));
};

export const initializeConversations = async (
  session: DemoSession | null,
): Promise<void> => {
  currentConversations = session && session.role !== "admin"
    ? await fetchConversations()
    : [];
  notifyConversationsChange();
};

export const reloadConversations = async (): Promise<void> => {
  currentConversations = await fetchConversations();
  notifyConversationsChange();
};

export const clearConversations = (): void => {
  currentConversations = [];
  notifyConversationsChange();
};

export const getConversationsSnapshot = (): ConversationSummary[] =>
  currentConversations;

export const subscribeToConversations = (listener: () => void) => {
  window.addEventListener("rentgm-conversations-change", listener);
  return () => window.removeEventListener("rentgm-conversations-change", listener);
};

export const useConversations = (): ConversationSummary[] =>
  useSyncExternalStore(
    subscribeToConversations,
    getConversationsSnapshot,
    getConversationsSnapshot,
  );
