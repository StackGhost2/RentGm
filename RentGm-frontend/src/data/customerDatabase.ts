import { useSyncExternalStore } from 'react';
import { loadJsonDatabase, saveJsonDatabase } from './jsonDatabaseApi';

export interface CustomerDatabase {
  profile: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
  };
}

const isCustomerDatabase = (value: unknown): value is CustomerDatabase => {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Partial<CustomerDatabase>;
  return typeof data.profile === 'object' &&
    data.profile !== null;
};

let currentDatabase: CustomerDatabase = {
  profile: { fullName: '', email: '', phone: '', location: '' },
};

export const initializeCustomerDatabase = async (): Promise<void> => {
  const database = await loadJsonDatabase(
    'customerDatabase',
    isCustomerDatabase,
  );
  currentDatabase = { profile: database.profile };
};

export const getCustomerDatabaseSnapshot = (): CustomerDatabase => currentDatabase;

export const subscribeToCustomerDatabase = (listener: () => void) => {
  window.addEventListener('rentgm-customer-database-change', listener);
  return () => {
    window.removeEventListener('rentgm-customer-database-change', listener);
  };
};

export const updateCustomerDatabase = (
  updater: (database: CustomerDatabase) => CustomerDatabase,
): void => {
  const next = updater(currentDatabase);
  currentDatabase = next;
  saveJsonDatabase('customerDatabase', next);
  window.dispatchEvent(new Event('rentgm-customer-database-change'));
};

export const useCustomerDatabase = (): CustomerDatabase =>
  useSyncExternalStore(
    subscribeToCustomerDatabase,
    getCustomerDatabaseSnapshot,
    getCustomerDatabaseSnapshot,
  );
