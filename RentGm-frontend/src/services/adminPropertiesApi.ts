import type { AdminProperty, PropertyStatus } from "../data/adminDatabase";

const API_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
type ModerationStatus = Extract<PropertyStatus, "Active" | "Rejected" | "Inactive">;

const isAdminProperty = (value: unknown): value is AdminProperty => {
  if (typeof value !== "object" || value === null) return false;
  const property = value as Partial<AdminProperty>;
  return Number.isInteger(property.id) &&
    typeof property.title === "string" &&
    typeof property.location === "string" &&
    typeof property.type === "string" &&
    typeof property.price === "number" &&
    Number.isInteger(property.bedrooms) &&
    Number.isInteger(property.bathrooms) &&
    typeof property.description === "string" &&
    typeof property.owner === "string" &&
    typeof property.ownerEmail === "string" &&
    typeof property.submitted === "string" &&
    Array.isArray(property.images) &&
    property.images.every((image) => typeof image === "string") &&
    ["Pending", "Active", "Rejected", "Inactive", "Rented"].includes(String(property.status));
};

const getErrorMessage = async (response: Response): Promise<string> => {
  try {
    const payload: unknown = await response.json();
    if (
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "object" &&
      payload.error !== null &&
      "message" in payload.error &&
      typeof payload.error.message === "string"
    ) {
      return payload.error.message;
    }
  } catch {
    return `Property moderation request failed (${response.status}).`;
  }
  return `Property moderation request failed (${response.status}).`;
};

const parseAdminProperty = (value: unknown): AdminProperty => {
  if (typeof value !== "object" || value === null || !("data" in value)) {
    throw new Error("The property moderation API returned an invalid response.");
  }
  const data = value.data;
  if (typeof data !== "object" || data === null || !("owner" in data)) {
    throw new Error("The property moderation API returned an invalid property.");
  }
  const owner = data.owner;
  const ownerName = typeof owner === "object" && owner !== null && "fullName" in owner &&
    typeof owner.fullName === "string" ? owner.fullName : "Unassigned";
  const ownerEmail = typeof owner === "object" && owner !== null && "email" in owner &&
    typeof owner.email === "string" ? owner.email : "";
  const submitted = "createdAt" in data && typeof data.createdAt === "string"
    ? new Date(data.createdAt).toLocaleDateString("en-GM")
    : "";
  const property = {
    ...data,
    owner: ownerName,
    ownerEmail,
    submitted,
  };
  if (!isAdminProperty(property)) {
    throw new Error("The property moderation API returned an invalid property.");
  }
  return property;
};

export const fetchAdminProperties = async (): Promise<AdminProperty[]> => {
  const response = await fetch(`${API_URL}/api/properties/admin`, {
    credentials: "same-origin",
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));

  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    !Array.isArray(payload.data)
  ) {
    throw new Error("The property moderation API returned an invalid response.");
  }
  return payload.data.map((property) => parseAdminProperty({ data: property }));
};

export const updateAdminPropertyStatus = async (
  propertyId: number,
  status: ModerationStatus,
): Promise<AdminProperty> => {
  const response = await fetch(
    `${API_URL}/api/properties/${encodeURIComponent(String(propertyId))}/admin-status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ status }),
    },
  );
  if (!response.ok) throw new Error(await getErrorMessage(response));
  return parseAdminProperty(await response.json());
};
