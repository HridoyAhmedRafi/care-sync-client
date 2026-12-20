import { API_BASE_URL } from "./auth-client";
import { ApiClientError } from "./api";

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data?: T;
  details?: unknown;
}

interface PublicFetchOptions {
  method?: "GET" | "POST";
  body?: unknown;
  signal?: AbortSignal;
}

/**
 * Fetches public endpoints that do not require a Bearer token.
 */
export async function publicFetch<T>(
  path: string,
  options: PublicFetchOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
      credentials: "omit",
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(0, "Unable to reach the CareSync server.");
  }

  const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !body?.success) {
    throw new ApiClientError(
      response.status,
      body?.message ?? "Request failed.",
      body?.details,
    );
  }

  return body.data as T;
}
