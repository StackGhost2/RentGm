import { loadJsonDatabase, saveJsonDatabase } from './jsonDatabaseApi';

export type UserRole = 'Customer' | 'Property Owner' | 'Agent' | 'Admin';
export type UserStatus = 'Active' | 'Pending' | 'Suspended';
export type PropertyStatus = 'Pending' | 'Active' | 'Rejected' | 'Inactive' | 'Rented';
export type VerificationStatus = 'Pending' | 'Verified' | 'Rejected';
export type ReportStatus = 'Open' | 'Investigating' | 'Resolved' | 'Dismissed';
export type ReportReason =
  | 'Suspected scam'
  | 'Incorrect information'
  | 'Duplicate listing'
  | 'Inappropriate content'
  | 'Other';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  joined: string;
  initials: string;
}

export interface AdminProperty {
  id: number;
  title: string;
  location: string;
  type: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  owner: string;
  ownerEmail: string;
  submitted: string;
  status: PropertyStatus;
  description: string;
  images: string[];
}

export interface AdminVerification {
  id: string;
  propertyTitle: string;
  location: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  propertyType: string;
  submittedDate: string;
  status: VerificationStatus;
  referenceNumber: string;
  documents: string[];
  notes: string;
}

export interface AdminReport {
  id: string;
  reference: string;
  propertyTitle: string;
  location: string;
  reportedBy: string;
  reporterEmail: string;
  reportedUser: string;
  reason: ReportReason;
  description: string;
  submittedDate: string;
  status: ReportStatus;
  adminNote: string;
}

interface AdminDatabase {
  dashboardStats: {
    label: string;
    icon: string;
    color: string;
  }[];
  users: AdminUser[];
  properties: AdminProperty[];
  verifications: AdminVerification[];
  reports: AdminReport[];
}

let currentDatabase: AdminDatabase = {
  dashboardStats: [],
  users: [],
  properties: [],
  verifications: [],
  reports: [],
};

const isAdminDatabase = (value: unknown): value is AdminDatabase => {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Partial<AdminDatabase>;
  return Array.isArray(data.dashboardStats) &&
    Array.isArray(data.users) &&
    Array.isArray(data.properties) &&
    Array.isArray(data.verifications) &&
    Array.isArray(data.reports);
};

export const initializeAdminDatabase = async (): Promise<void> => {
  currentDatabase = await loadJsonDatabase(
    'adminDatabase',
    isAdminDatabase,
  );
};

export const saveAdminDatabase = (data: AdminDatabase): void => {
  currentDatabase = data;
  saveJsonDatabase('adminDatabase', data);
  window.dispatchEvent(new Event('rentgm-admin-database-change'));
};

export const getAdminDatabaseSnapshot = (): AdminDatabase =>
  currentDatabase;

export const subscribeToAdminDatabase = (listener: () => void) => {
  window.addEventListener('rentgm-admin-database-change', listener);

  return () => {
    window.removeEventListener('rentgm-admin-database-change', listener);
  };
};

export type { AdminDatabase };
