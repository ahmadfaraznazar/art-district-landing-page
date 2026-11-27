/**
 * Typed fetch client for the Nytro360 CRM API.
 *
 * Browser-safe: reads token from localStorage and injects the custom
 * `token: Bearer <jwt>` header that the CRM backend expects.
 */

import { CrmClientError, getToken, clearSession } from "./auth";
import { extractApiErrorMessage } from "./errors";
import { API_BASE_URL } from "@/config/constants";

type CrmMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface CrmFetchOptions {
  params?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Return the raw response text instead of JSON (e.g. CSV downloads). */
  raw?: boolean;
  /** Return the response as a binary Blob (e.g. XLSX/PDF downloads). */
  blob?: boolean;
}

const cleanBase = API_BASE_URL;

async function crmFetch<T>(
  endpoint: string,
  method: CrmMethod,
  opts: CrmFetchOptions = {}
): Promise<T> {
  const requestUrl = `${cleanBase}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
  const url = new URL(
    requestUrl,
    typeof window === "undefined" ? "http://localhost" : window.location.origin,
  );

  if (opts.params) {
    for (const [k, v] of Object.entries(opts.params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }

  // A FormData body has to keep its own multipart boundary, so the JSON
  // content type is only set for serialised payloads.
  const isFormData =
    typeof FormData !== "undefined" && opts.body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...opts.headers,
  };

  const token = getToken();
  if (token) {
    const bearer = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
    headers.token = bearer;
    headers.Authorization = bearer;
  }

  const init: RequestInit = {
    method,
    headers,
    signal: opts.signal,
  };

  if (opts.body !== undefined && method !== "GET") {
    init.body = isFormData ? (opts.body as FormData) : JSON.stringify(opts.body);
  }

  const res = await fetch(url.toString(), init);

  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") {
      clearSession();
      if (!window.location.pathname.startsWith("/login")) {
        // Full page replacement ensures React/TanStack caches are completely reset
        window.location.replace("/login");
      }
    }
    let message = res.statusText || "Request failed.";
    let payload: unknown;
    try {
      const text = await res.text();
      try {
        payload = JSON.parse(text);
        message = extractApiErrorMessage(payload, message);
      } catch {
        // Not JSON — use the raw body when it is non-empty.
        if (text.trim()) message = text.trim();
      }
    } catch {
      // keep default
    }
    throw new CrmClientError(message, res.status, payload);
  }

  if (res.status === 204) return null as unknown as T;

  if (opts.raw) return (await res.text()) as unknown as T;
  if (opts.blob) return (await res.blob()) as unknown as T;

  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Named helpers matching API.md endpoints
// ---------------------------------------------------------------------------

export const crm = {
  get: <T>(endpoint: string, params?: CrmFetchOptions["params"]) =>
    crmFetch<T>(endpoint, "GET", { params }),

  /** GET returning the raw response body as text (CSV/template downloads). */
  getText: (endpoint: string, params?: CrmFetchOptions["params"]) =>
    crmFetch<string>(endpoint, "GET", { params, raw: true }),

  /** GET returning the response as a binary Blob (XLSX, PDFs, attachments). */
  getBlob: (endpoint: string, params?: CrmFetchOptions["params"]) =>
    crmFetch<Blob>(endpoint, "GET", { params, blob: true }),

  post: <T>(endpoint: string, body?: unknown, opts?: Omit<CrmFetchOptions, "body">) =>
    crmFetch<T>(endpoint, "POST", { ...opts, body }),

  put: <T>(endpoint: string, body?: unknown, opts?: Omit<CrmFetchOptions, "body">) =>
    crmFetch<T>(endpoint, "PUT", { ...opts, body }),

  patch: <T>(endpoint: string, body?: unknown, opts?: Omit<CrmFetchOptions, "body">) =>
    crmFetch<T>(endpoint, "PATCH", { ...opts, body }),

  /** `multipart/form-data` POST — used by media & document upload endpoints. */
  upload: <T>(endpoint: string, body: FormData, opts?: Omit<CrmFetchOptions, "body">) =>
    crmFetch<T>(endpoint, "POST", { ...opts, body }),

  delete: <T>(endpoint: string, body?: unknown, opts?: Omit<CrmFetchOptions, "body">) =>
    crmFetch<T>(endpoint, "DELETE", { ...opts, body }),
};

/** Helper to trigger browser download of a received Blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
