"use client";

export const CSRF_COOKIE_NAME = "sanchari_csrf_token";

/**
 * Reads the CSRF token from the cookie.
 */
export function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${CSRF_COOKIE_NAME}=`));
  if (match) {
    return decodeURIComponent(match.substring(CSRF_COOKIE_NAME.length + 1));
  }
  return null;
}

/**
 * Creates fetch options with CSRF token for mutating requests.
 */
export function createCsrfFetchOptions(
  options: RequestInit = {}
): RequestInit {
  const method = (options.method || "GET").toUpperCase();
  const isMutating = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  const headers = new Headers(options.headers);
  if (isMutating) {
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      headers.set("X-CSRF-Token", csrfToken);
    }
  }

  return {
    ...options,
    headers,
  };
}

/**
 * Wrapper around fetch that automatically includes CSRF token for mutating requests.
 */
export async function csrfFetch(
  input: RequestInfo | URL,
  options: RequestInit = {}
): Promise<Response> {
  const fetchOptions = createCsrfFetchOptions(options);
  return fetch(input, fetchOptions);
}