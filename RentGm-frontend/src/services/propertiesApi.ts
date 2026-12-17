import type { ProviderProperty } from "../data/providerDatabase";

const API_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export type PropertyInput = Omit<ProviderProperty, "id" | "status">;

const isProviderProperty = (value: unknown): value is ProviderProperty => {
  if (typeof value !== "object" || value === null) return false;
  const property = value as Partial<ProviderProperty>;
  return Number.isInteger(property.id) &&
    typeof property.title === "string" &&
    typeof property.description === "string" &&
    typeof property.type === "string" &&
    typeof property.price === "number" &&
    Number.isInteger(property.bedrooms) &&
    Number.isInteger(property.bathrooms) &&
    typeof property.area === "number" &&
    typeof property.location === "string" &&
    typeof property.address === "string" &&
    typeof property.furnished === "string" &&
    Array.isArray(property.amenities) &&
    property.amenities.every((amenity) => typeof amenity === "string") &&
    Array.isArray(property.images) &&
    property.images.every((image) => typeof image === "string") &&
    ["Active", "Pending", "Rejected", "Rented", "Inactive"].includes(String(property.status));
};

const parseProperty = (payload: unknown): ProviderProperty => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    !isProviderProperty(payload.data)
  ) {
    throw new Error("The properties API returned an invalid response.");
  }
  return payload.data;
};

const request = async (path: string, init?: RequestInit): Promise<Response> => {
  const response = await fetch(`${API_URL}/api/properties${path}`, {
    ...init,
    credentials: "same-origin",
    headers: {
      ...(init?.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    let message = `Property request failed (${response.status}).`;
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
        message = payload.error.message;
      }
    } catch {
      // Keep the HTTP status message when the server does not return JSON.
    }
    throw new Error(message);
  }
  return response;
};

export const uploadPropertyImages = async (files: File[]): Promise<string[]> => {
  const formData = new FormData();
  files.forEach((file) => formData.append("images", file));
  const response = await request("/images", { method: "POST", body: formData });
  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("images" in payload.data) ||
    !Array.isArray(payload.data.images) ||
    !payload.data.images.every((image) => typeof image === "string")
  ) {
    throw new Error("The image upload API returned an invalid response.");
  }
  return payload.data.images;
};

export const fetchActiveProperties = async (): Promise<ProviderProperty[]> => {
  const response = await fetch(`${API_URL}/api/properties`);
  if (!response.ok) {
    throw new Error(`Could not load properties (${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    !Array.isArray(payload.data) ||
    !payload.data.every(isProviderProperty)
  ) {
    throw new Error("The properties API returned an invalid response.");
  }

  return payload.data;
};

export const fetchOwnedProperties = async (): Promise<ProviderProperty[]> => {
  const response = await request("/mine");
  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    !Array.isArray(payload.data) ||
    !payload.data.every(isProviderProperty)
  ) {
    throw new Error("The properties API returned an invalid response.");
  }
  return payload.data;
};

export const fetchOwnedProperty = async (id: string): Promise<ProviderProperty> => {
  const response = await request(`/mine/${encodeURIComponent(id)}`);
  return parseProperty(await response.json());
};

export const createOwnedProperty = async (property: PropertyInput): Promise<ProviderProperty> => {
  const response = await request("", {
    method: "POST",
    body: JSON.stringify(property),
  });
  return parseProperty(await response.json());
};

export const updateOwnedProperty = async (
  id: number,
  property: PropertyInput,
): Promise<ProviderProperty> => {
  const response = await request(`/${encodeURIComponent(String(id))}`, {
    method: "PATCH",
    body: JSON.stringify(property),
  });
  return parseProperty(await response.json());
};

export const updateOwnedPropertyStatus = async (
  id: number,
  status: "Inactive" | "Pending",
): Promise<ProviderProperty> => {
  const response = await request(`/${encodeURIComponent(String(id))}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return parseProperty(await response.json());
};

export const deleteOwnedProperty = async (id: number): Promise<void> => {
  await request(`/${encodeURIComponent(String(id))}`, { method: "DELETE" });
};

export const fetchActiveProperty = async (id: string): Promise<ProviderProperty | null> => {
  const response = await fetch(`${API_URL}/api/properties/${encodeURIComponent(id)}`);
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Could not load property (${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    !isProviderProperty(payload.data)
  ) {
    throw new Error("The property API returned an invalid response.");
  }

  return payload.data;
};
