const API_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const readErrorMessage = async (response: Response): Promise<string> => {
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
    return `Saved properties request failed (${response.status}).`;
  }
  return `Saved properties request failed (${response.status}).`;
};

export const fetchSavedPropertyIds = async (): Promise<number[]> => {
  const response = await fetch(`${API_URL}/api/saved-properties`, {
    credentials: "same-origin",
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));

  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("propertyIds" in payload.data) ||
    !Array.isArray(payload.data.propertyIds) ||
    !payload.data.propertyIds.every((id) => Number.isInteger(id) && Number(id) > 0)
  ) {
    throw new Error("The saved properties API returned an invalid response.");
  }
  return payload.data.propertyIds;
};

export const addSavedProperty = async (propertyId: number): Promise<void> => {
  const response = await fetch(`${API_URL}/api/saved-properties`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ propertyId }),
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
};

export const deleteSavedProperty = async (propertyId: number): Promise<void> => {
  const response = await fetch(
    `${API_URL}/api/saved-properties/${encodeURIComponent(String(propertyId))}`,
    { method: "DELETE", credentials: "same-origin" },
  );
  if (!response.ok) throw new Error(await readErrorMessage(response));
};
