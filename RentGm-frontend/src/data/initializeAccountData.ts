import type { DemoSession } from './demoSession';
import { initializeConversations } from './conversations';
import { initializeSavedProperties } from './savedProperties';
import { initializeViewings } from './viewings';

export const initializeAccountData = async (session: DemoSession): Promise<void> => {
  const results = await Promise.allSettled([
    initializeSavedProperties(session),
    initializeViewings(session),
    initializeConversations(session),
  ]);
  for (const result of results) {
    if (result.status === 'rejected') {
      const message = result.reason instanceof Error
        ? result.reason.message
        : 'Could not load your account data.';
      window.dispatchEvent(new CustomEvent('rentgm-api-error', { detail: message }));
    }
  }
};
