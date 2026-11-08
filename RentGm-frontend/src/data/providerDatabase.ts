import { useSyncExternalStore } from 'react';
import { loadJsonDatabase, saveJsonDatabase } from './jsonDatabaseApi';

export type ProviderPropertyStatus =
  | 'Active'
  | 'Pending'
  | 'Rejected'
  | 'Rented'
  | 'Inactive';

export type ProviderViewingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Rejected'
  | 'Cancelled';

export interface ProviderProperty {
  id: number;
  title: string;
  description: string;
  type: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  location: string;
  address: string;
  furnished: string;
  amenities: string[];
  images: string[];
  status: ProviderPropertyStatus;
}

export interface ProviderViewing {
  id: number;
  customer: string;
  initials: string;
  phone: string;
  property: string;
  propertyId: number;
  date: string;
  time: string;
  message: string;
  status: ProviderViewingStatus;
}

export interface ProviderMessage {
  id: number;
  sender: 'provider' | 'customer';
  text: string;
  time: string;
}

export interface ProviderConversation {
  id: number;
  customerName: string;
  initials: string;
  property: string;
  propertyId: number;
  lastMessage: string;
  time: string;
  unread: number;
  customerUnread: number;
  online: boolean;
  messages: ProviderMessage[];
}

export interface ProviderProfileData {
  fullName: string;
  email: string;
  phone: string;
  accountType: string;
  bio: string;
}

export interface ProviderDatabase {
  properties: ProviderProperty[];
  viewings: ProviderViewing[];
  conversations: ProviderConversation[];
  profile: ProviderProfileData;
}

const isProviderDatabase = (value: unknown): value is ProviderDatabase => {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Partial<ProviderDatabase>;
  return Array.isArray(data.properties) &&
    Array.isArray(data.viewings) &&
    Array.isArray(data.conversations) &&
    typeof data.profile === 'object' &&
    data.profile !== null;
};

let currentDatabase: ProviderDatabase = {
  properties: [],
  viewings: [],
  conversations: [],
  profile: { fullName: '', email: '', phone: '', accountType: '', bio: '' },
};

export const initializeProviderDatabase = async (): Promise<void> => {
  const database = await loadJsonDatabase('providerDatabase', isProviderDatabase);
  currentDatabase = {
    ...database,
    conversations: database.conversations.map((conversation) => ({
      ...conversation,
      customerUnread: conversation.customerUnread ?? 0,
    })),
  };
};

export const getProviderDatabaseSnapshot = (): ProviderDatabase => currentDatabase;

export const subscribeToProviderDatabase = (listener: () => void) => {
  window.addEventListener('rentgm-provider-database-change', listener);
  return () => {
    window.removeEventListener('rentgm-provider-database-change', listener);
  };
};

export const saveProviderDatabase = (database: ProviderDatabase): void => {
  currentDatabase = database;
  saveJsonDatabase('providerDatabase', database);
  window.dispatchEvent(new Event('rentgm-provider-database-change'));
};

export const updateProviderDatabase = (
  updater: (database: ProviderDatabase) => ProviderDatabase,
): void => {
  saveProviderDatabase(updater(currentDatabase));
};

export const useProviderDatabase = (): ProviderDatabase =>
  useSyncExternalStore(
    subscribeToProviderDatabase,
    getProviderDatabaseSnapshot,
    getProviderDatabaseSnapshot,
  );
