export type ViewingStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Rejected"
  | "Cancelled";

export interface ViewingRequest {
  id: string;
  propertyId: number;
  property: string;
  location: string;
  image: string;
  preferredAt: string;
  message: string;
  status: ViewingStatus;
  customer?: string;
  phone?: string;
  initials?: string;
}

const API_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const fromApiStatus = (status: unknown): ViewingStatus | null => {
  if (typeof status !== "string") return null;
  const statuses: Record<string, ViewingStatus> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    COMPLETED: "Completed",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
  };
  return statuses[status] ?? null;
};

const parseViewing = (value: unknown): ViewingRequest => {
  if (typeof value !== "object" || value === null) {
    throw new Error("The viewings API returned an invalid request.");
  }
  const record = value as Record<string, unknown>;
  const status = fromApiStatus(record.status);
  if (
    typeof record.id !== "string" ||
    !Number.isInteger(record.propertyId) ||
    typeof record.property !== "string" ||
    typeof record.location !== "string" ||
    typeof record.image !== "string" ||
    typeof record.preferredAt !== "string" ||
    typeof record.message !== "string" ||
    !status
  ) {
    throw new Error("The viewings API returned an invalid request.");
  }
  return {
    id: record.id,
    propertyId: Number(record.propertyId),
    property: record.property,
    location: record.location,
    image: record.image,
    preferredAt: record.preferredAt,
    message: record.message,
    status,
    ...(typeof record.customer === "string" ? { customer: record.customer } : {}),
    ...(typeof record.phone === "string" ? { phone: record.phone } : {}),
    ...(typeof record.initials === "string" ? { initials: record.initials } : {}),
  };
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
    return `Viewing request failed (${response.status}).`;
  }
  return `Viewing request failed (${response.status}).`;
};

const parseSingleViewing = async (response: Response): Promise<ViewingRequest> => {
  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("viewing" in payload.data)
  ) {
    throw new Error("The viewings API returned an invalid response.");
  }
  return parseViewing(payload.data.viewing);
};

export const fetchViewings = async (): Promise<ViewingRequest[]> => {
  const response = await fetch(`${API_URL}/api/viewings`, { credentials: "same-origin" });
  if (!response.ok) throw new Error(await getErrorMessage(response));
  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("viewings" in payload.data) ||
    !Array.isArray(payload.data.viewings)
  ) {
    throw new Error("The viewings API returned an invalid response.");
  }
  return payload.data.viewings.map(parseViewing);
};

export const createViewing = async (
  propertyId: number,
  date: string,
  time: string,
  message: string,
): Promise<ViewingRequest> => {
  const preferredAt = new Date(`${date}T${time}`).toISOString();
  const response = await fetch(`${API_URL}/api/viewings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ propertyId, preferredAt, message }),
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));
  return parseSingleViewing(response);
};

export const changeViewingStatus = async (
  id: string,
  status: Exclude<ViewingStatus, "Pending">,
): Promise<ViewingRequest> => {
  const apiStatus = status.toUpperCase();
  const response = await fetch(`${API_URL}/api/viewings/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ status: apiStatus }),
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));
  return parseSingleViewing(response);
};
