import type { AuthProviders } from "@/types/auth";
import { API_BASE_URL, AUTH_BASE_URL } from "./auth-client";

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data?: T;
  details?: unknown;
}

export class ApiClientError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

export const SESSION_EXPIRED_EVENT = "caresync:session-expired";

export function notifySessionExpired(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
  }
}

interface TokenCache {
  token: string;
  expiresAt: number;
}

// Access tokens are kept in memory only (never localStorage) and refreshed on demand.
let tokenCache: TokenCache | null = null;
let inFlightTokenRequest: Promise<string | null> | null = null;

function getTokenExpiry(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(normalized)) as { exp?: unknown };
    return typeof decoded.exp === "number" ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
}

async function requestAccessToken(): Promise<string | null> {
  try {
    const response = await fetch(`${AUTH_BASE_URL}/api/auth/token`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      tokenCache = null;
      return null;
    }

    const body = (await response.json()) as { token?: unknown };
    if (typeof body.token !== "string" || body.token.length === 0) {
      tokenCache = null;
      return null;
    }

    const expiresAt = getTokenExpiry(body.token) ?? Date.now() + 60_000;
    tokenCache = { token: body.token, expiresAt };
    return body.token;
  } catch {
    tokenCache = null;
    return null;
  }
}

export async function getAccessToken(forceRefresh = false): Promise<string | null> {
  if (
    !forceRefresh &&
    tokenCache &&
    tokenCache.expiresAt - 30_000 > Date.now()
  ) {
    return tokenCache.token;
  }

  if (!inFlightTokenRequest) {
    inFlightTokenRequest = requestAccessToken().finally(() => {
      inFlightTokenRequest = null;
    });
  }

  return inFlightTokenRequest;
}

export function clearAccessToken(): void {
  tokenCache = null;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await getAccessToken();
  if (!token) {
    throw new ApiClientError(401, "Not authenticated. Please sign in again.");
  }

  const send = async (accessToken: string) => {
    const headers = new Headers(init.headers);
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    headers.set("Authorization", `Bearer ${accessToken}`);

    return fetch(`${API_BASE_URL}/api/v1${path}`, {
      ...init,
      credentials: "include",
      headers,
    });
  };

  let response: Response;
  try {
    response = await send(token);
    if (response.status === 401) {
      clearAccessToken();
      const refreshed = await getAccessToken(true);
      if (refreshed) {
        response = await send(refreshed);
      }
    }
  } catch {
    throw new ApiClientError(0, "Unable to reach the CareSync server.");
  }

  const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !body?.success) {
    if (response.status === 401) {
      notifySessionExpired();
    }
    throw new ApiClientError(
      response.status,
      body?.message ?? "Request failed.",
      body?.details,
    );
  }

  return body.data as T;
}

export async function fetchAuthProviders(): Promise<AuthProviders> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/providers`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new ApiClientError(response.status, "Unable to load auth providers.");
  }

  const body = (await response.json()) as ApiEnvelope<AuthProviders>;
  if (!body.success || !body.data) {
    throw new ApiClientError(500, "Invalid auth providers response.");
  }

  return body.data;
}
