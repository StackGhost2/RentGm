const API_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
}

export type UserProfileUpdate = Partial<Omit<UserProfile, "id">>;

const parseProfile = (payload: unknown): UserProfile => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null
  ) {
    throw new Error("The profile API returned an invalid response.");
  }

  const profile = payload.data;
  if (
    !("id" in profile) ||
    !("fullName" in profile) ||
    !("email" in profile) ||
    !("phone" in profile) ||
    !("location" in profile) ||
    !("bio" in profile) ||
    typeof profile.id !== "string" ||
    typeof profile.fullName !== "string" ||
    typeof profile.email !== "string" ||
    (typeof profile.phone !== "string" && profile.phone !== null) ||
    typeof profile.location !== "string" ||
    typeof profile.bio !== "string"
  ) {
    throw new Error("The profile API returned an invalid profile.");
  }

  return {
    id: profile.id,
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone ?? "",
    location: profile.location,
    bio: profile.bio,
  };
};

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
    return `Profile request failed (${response.status}).`;
  }
  return `Profile request failed (${response.status}).`;
};

const requestProfile = async (
  init?: RequestInit,
): Promise<UserProfile> => {
  const response = await fetch(`${API_URL}/api/users/me`, {
    ...init,
    credentials: "same-origin",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
  return parseProfile(await response.json());
};

export const fetchUserProfile = (): Promise<UserProfile> => requestProfile();

export const updateUserProfile = (
  profile: UserProfileUpdate,
): Promise<UserProfile> =>
  requestProfile({
    method: "PATCH",
    body: JSON.stringify(profile),
  });
