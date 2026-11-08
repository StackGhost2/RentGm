import { useSyncExternalStore } from 'react';

export type PortalRole = 'customer' | 'provider' | 'admin';

export interface DemoSession {
  name: string;
  email: string;
  role: PortalRole;
}

const STORAGE_KEY = 'rentgm-demo-session';

const readSession = (): DemoSession | null => {
  const value = window.localStorage.getItem(STORAGE_KEY);
  if (!value) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch (error) {
    throw new Error('Saved session is not valid JSON.', { cause: error });
  }
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('role' in parsed) ||
    !('name' in parsed) ||
    !('email' in parsed) ||
    !['customer', 'provider', 'admin'].includes(String(parsed.role)) ||
    typeof parsed.name !== 'string' ||
    typeof parsed.email !== 'string'
  ) {
    throw new Error('Saved session has an invalid structure.');
  }
  return parsed as DemoSession;
};

let currentSession = readSession();

export const getDemoSessionSnapshot = (): DemoSession | null => currentSession;

export const subscribeToDemoSession = (listener: () => void) => {
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    currentSession = readSession();
    listener();
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener('rentgm-demo-session-change', listener);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('rentgm-demo-session-change', listener);
  };
};

export const setDemoSession = (session: DemoSession): void => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  currentSession = session;
  window.dispatchEvent(new Event('rentgm-demo-session-change'));
};

export const clearDemoSession = (): void => {
  window.localStorage.removeItem(STORAGE_KEY);
  currentSession = null;
  window.dispatchEvent(new Event('rentgm-demo-session-change'));
};

export const useDemoSession = (): DemoSession | null =>
  useSyncExternalStore(
    subscribeToDemoSession,
    getDemoSessionSnapshot,
    getDemoSessionSnapshot,
  );
