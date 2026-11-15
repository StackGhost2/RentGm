import { useSyncExternalStore } from 'react';
import { fetchCurrentUser, logoutFromServer } from '../services/authApi';
import { clearConversations } from './conversations';
import { clearSavedProperties } from './savedProperties';
import { clearViewings } from './viewings';

export type PortalRole = 'customer' | 'provider' | 'admin';

export interface DemoSession {
  id: string;
  name: string;
  email: string;
  role: PortalRole;
}

let currentSession: DemoSession | null = null;
let sessionInitializationError = '';
let isSessionInitialized = false;

const notifySessionChange = () => {
  window.dispatchEvent(new Event('rentgm-demo-session-change'));
};

export const initializeDemoSession = async (): Promise<void> => {
  try {
    currentSession = await fetchCurrentUser();
    sessionInitializationError = '';
  } catch (error: unknown) {
    currentSession = null;
    sessionInitializationError = error instanceof Error
      ? error.message
      : 'Could not verify your RentGM session.';
  } finally {
    isSessionInitialized = true;
  }
  notifySessionChange();
};

export const getDemoSessionSnapshot = (): DemoSession | null => currentSession;
export const getDemoSessionInitializationError = (): string => sessionInitializationError;
export const getDemoSessionInitializedSnapshot = (): boolean => isSessionInitialized;

export const subscribeToDemoSession = (listener: () => void) => {
  window.addEventListener('rentgm-demo-session-change', listener);
  return () => {
    window.removeEventListener('rentgm-demo-session-change', listener);
  };
};

export const setDemoSession = (session: DemoSession): void => {
  currentSession = session;
  sessionInitializationError = '';
  isSessionInitialized = true;
  notifySessionChange();
};

export const updateDemoSessionProfile = (profile: Pick<DemoSession, 'name' | 'email'>): void => {
  if (!currentSession) return;
  currentSession = { ...currentSession, ...profile };
  notifySessionChange();
};

export const clearDemoSession = (): void => {
  currentSession = null;
  sessionInitializationError = '';
  isSessionInitialized = true;
  clearConversations();
  clearSavedProperties();
  clearViewings();
  notifySessionChange();
  // Keep the UI responsive while the server revokes the cookie-backed session.
  void logoutFromServer().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Could not end the session.';
    window.dispatchEvent(new CustomEvent('rentgm-api-error', { detail: message }));
  });
};

export const useDemoSession = (): DemoSession | null =>
  useSyncExternalStore(
    subscribeToDemoSession,
    getDemoSessionSnapshot,
    getDemoSessionSnapshot,
  );

export const useDemoSessionInitializationError = (): string =>
  useSyncExternalStore(
    subscribeToDemoSession,
    getDemoSessionInitializationError,
    getDemoSessionInitializationError,
  );

export const useDemoSessionInitialized = (): boolean =>
  useSyncExternalStore(
    subscribeToDemoSession,
    getDemoSessionInitializedSnapshot,
    getDemoSessionInitializedSnapshot,
  );
