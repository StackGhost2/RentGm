import { useSyncExternalStore } from 'react';
import {
  getAdminDatabaseSnapshot,
  subscribeToAdminDatabase,
} from './adminDatabase';

export const useAdminDatabase = () =>
  useSyncExternalStore(
    subscribeToAdminDatabase,
    getAdminDatabaseSnapshot,
    getAdminDatabaseSnapshot,
  );
