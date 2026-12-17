import type {
  AdminReport,
  AdminUser,
  AdminVerification,
  ReportStatus,
  UserStatus,
  VerificationStatus,
} from "../data/adminDatabase";

const API_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isOneOf = <T extends string>(value: unknown, values: readonly T[]): value is T =>
  typeof value === "string" && values.some((item) => item === value);

const readError = async (response: Response): Promise<string> => {
  try {
    const payload: unknown = await response.json();
    if (isRecord(payload) && isRecord(payload.error) && typeof payload.error.message === "string") {
      return payload.error.message;
    }
  } catch {
    return `Admin request failed (${response.status}).`;
  }
  return `Admin request failed (${response.status}).`;
};

const request = async (path: string, init?: RequestInit): Promise<unknown> => {
  const response = await fetch(`${API_URL}/api/admin${path}`, {
    ...init,
    credentials: "same-origin",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) throw new Error(await readError(response));
  return response.json() as Promise<unknown>;
};

const getDataArray = (payload: unknown): unknown[] => {
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error("The admin API returned an invalid response.");
  }
  return payload.data;
};

const parseUser = (value: unknown): AdminUser => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.email !== "string" ||
    typeof value.phone !== "string" ||
    !isOneOf(value.role, ["Customer", "Property Owner", "Agent", "Admin"] as const) ||
    !isOneOf(value.status, ["Active", "Pending", "Suspended"] as const) ||
    typeof value.joined !== "string" ||
    typeof value.initials !== "string"
  ) {
    throw new Error("The admin API returned an invalid user.");
  }
  return {
    id: value.id,
    name: value.name,
    email: value.email,
    phone: value.phone,
    role: value.role,
    status: value.status,
    joined: value.joined,
    initials: value.initials,
  };
};

const parseVerification = (value: unknown): AdminVerification => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.propertyTitle !== "string" ||
    typeof value.location !== "string" ||
    typeof value.ownerName !== "string" ||
    typeof value.ownerEmail !== "string" ||
    typeof value.ownerPhone !== "string" ||
    typeof value.propertyType !== "string" ||
    typeof value.submittedDate !== "string" ||
    !isOneOf(value.status, ["Pending", "Verified", "Rejected"] as const) ||
    typeof value.referenceNumber !== "string" ||
    !Array.isArray(value.documents) ||
    !value.documents.every((document) => typeof document === "string") ||
    typeof value.notes !== "string"
  ) {
    throw new Error("The admin API returned an invalid verification.");
  }
  return {
    id: value.id,
    propertyTitle: value.propertyTitle,
    location: value.location,
    ownerName: value.ownerName,
    ownerEmail: value.ownerEmail,
    ownerPhone: value.ownerPhone,
    propertyType: value.propertyType,
    status: value.status,
    referenceNumber: value.referenceNumber,
    documents: value.documents,
    notes: value.notes,
    submittedDate: new Date(value.submittedDate).toLocaleDateString("en-GM"),
  };
};

const parseReport = (value: unknown): AdminReport => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.reference !== "string" ||
    typeof value.propertyTitle !== "string" ||
    typeof value.location !== "string" ||
    typeof value.reportedBy !== "string" ||
    typeof value.reporterEmail !== "string" ||
    typeof value.reportedUser !== "string" ||
    !isOneOf(value.reason, ["Suspected scam", "Incorrect information", "Duplicate listing", "Inappropriate content", "Other"] as const) ||
    typeof value.description !== "string" ||
    typeof value.submittedDate !== "string" ||
    !isOneOf(value.status, ["Open", "Investigating", "Resolved", "Dismissed"] as const) ||
    typeof value.adminNote !== "string"
  ) {
    throw new Error("The admin API returned an invalid report.");
  }
  return {
    id: value.id,
    reference: value.reference,
    propertyTitle: value.propertyTitle,
    location: value.location,
    reportedBy: value.reportedBy,
    reporterEmail: value.reporterEmail,
    reportedUser: value.reportedUser,
    reason: value.reason,
    description: value.description,
    status: value.status,
    adminNote: value.adminNote,
    submittedDate: new Date(value.submittedDate).toLocaleDateString("en-GM"),
  };
};

export const fetchAdminUsers = async (): Promise<AdminUser[]> =>
  getDataArray(await request("/users")).map(parseUser);

export const updateAdminUser = async (id: string, status: UserStatus): Promise<void> => {
  await request(`/users/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
};

export const fetchAdminVerifications = async (): Promise<AdminVerification[]> =>
  getDataArray(await request("/verifications")).map(parseVerification);

export const decideAdminVerification = async (
  id: string,
  status: Extract<VerificationStatus, "Verified" | "Rejected">,
  notes: string,
): Promise<void> => {
  await request(`/verifications/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status, notes }),
  });
};

export const fetchAdminReports = async (): Promise<AdminReport[]> =>
  getDataArray(await request("/reports")).map(parseReport);

export const updateAdminReport = async (
  id: string,
  status: ReportStatus,
  adminNote: string,
): Promise<void> => {
  await request(`/reports/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status, adminNote }),
  });
};

export const submitListingReport = async (
  propertyId: number,
  reason: AdminReport["reason"],
  description: string,
): Promise<void> => {
  await request("/reports", {
    method: "POST",
    body: JSON.stringify({ propertyId, reason, description }),
  });
};

export const submitPropertyVerification = async (
  propertyId: number,
  documents: string[],
): Promise<void> => {
  await request("/verifications", {
    method: "POST",
    body: JSON.stringify({ propertyId, documents }),
  });
};
