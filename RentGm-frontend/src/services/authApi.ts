import type { DemoSession } from "../data/demoSession";

const API_URL = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

interface ApiUser {
  id: string;
  fullName: string;
  email: string;
  role: "CUSTOMER" | "PROVIDER" | "ADMIN";
}

const toPortalSession = (user: ApiUser): DemoSession => ({
  id: user.id,
  name: user.fullName,
  email: user.email,
  role: user.role === "CUSTOMER" ? "customer" : user.role === "PROVIDER" ? "provider" : "admin",
});

// Treat API responses as untrusted input before using the returned role in portal navigation.
const parseUser = (payload: unknown): DemoSession => {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    typeof payload.data !== "object" ||
    payload.data === null ||
    !("user" in payload.data) ||
    typeof payload.data.user !== "object" ||
    payload.data.user === null
  ) {
    throw new Error("The authentication API returned an invalid response.");
  }

  const user = payload.data.user;
  if (!("id" in user) || !("fullName" in user) || !("email" in user) || !("role" in user)) {
    throw new Error("The authentication API returned an invalid user.");
  }
  const id = user.id;
  const fullName = user.fullName;
  const email = user.email;
  const role = user.role;
  if (
    typeof id !== "string" ||
    typeof fullName !== "string" ||
    typeof email !== "string" ||
    (role !== "CUSTOMER" && role !== "PROVIDER" && role !== "ADMIN")
  ) {
    throw new Error("The authentication API returned an invalid user.");
  }

  return toPortalSession({ id, fullName, email, role });
};

const errorMessage = async (response: Response, fallback: string): Promise<string> => {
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
    return fallback;
  }
  return fallback;
};

const postAuth = async (path: string, data: object): Promise<DemoSession> => {
  const response = await fetch(`${API_URL}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Keep the HttpOnly cookie in the browser; frontend code never reads the session token.
    credentials: "same-origin",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response, `Authentication failed (${response.status}).`));
  }
  return parseUser(await response.json());
};

const postPasswordRecovery = async (
  path: "password/forgot" | "password/reset",
  data: object,
): Promise<void> => {
  const response = await fetch(`${API_URL}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response, `Password recovery failed (${response.status}).`));
  }
};

const postAuthAction = async (path: string, data: object): Promise<void> => {
  const response = await fetch(`${API_URL}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response, `Authentication failed (${response.status}).`));
  }
};

export const requestPasswordReset = (email: string): Promise<void> =>
  postPasswordRecovery("password/forgot", { email });

export const resetPasswordWithToken = (
  token: string,
  newPassword: string,
): Promise<void> => postPasswordRecovery("password/reset", { token, newPassword });

export const loginWithPassword = (email: string, password: string): Promise<DemoSession> =>
  postAuth("login", { email, password });

export const registerAccount = (
  account: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    role: "CUSTOMER" | "PROVIDER";
  },
): Promise<void> => postAuthAction("register", account);

export const verifyEmailAddress = (email: string, code: string): Promise<void> =>
  postAuthAction("email/verify", { email, code });

export const resendEmailVerification = (email: string): Promise<void> =>
  postAuthAction("email/resend", { email });

export const changePassword = async (
  currentPassword: string,
  newPassword: string,
): Promise<void> => {
  await postAuth("password", { currentPassword, newPassword });
};

export const fetchCurrentUser = async (): Promise<DemoSession | null> => {
  const response = await fetch(`${API_URL}/api/auth/me`, {
    credentials: "same-origin",
  });
  if (response.status === 401) return null;
  if (!response.ok) {
    throw new Error(await errorMessage(response, `Could not check the current session (${response.status}).`));
  }
  return parseUser(await response.json());
};

export const logoutFromServer = async (): Promise<void> => {
  const response = await fetch(`${API_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "same-origin",
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response, `Could not end the session (${response.status}).`));
  }
};
