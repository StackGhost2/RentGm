import type { ProviderProperty } from "../data/providerDatabase";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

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
