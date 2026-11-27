/**
 * Shared helpers for interpreting CRM/HRMS backend error payloads.
 *
 * The HRMS backend nests its message under `error.message`
 * (`{ success: false, error: { message } }`), while the legacy CRM responses
 * put it at the top level (`{ status: false, message }`). Both shapes are
 * handled here so callers never surface `"[object Object]"`.
 */

/** Structural shape of a thrown `CrmClientError`. */
export interface CrmErrorLike {
  status: number;
  message: string;
  name?: string;
}

/** Narrow an unknown thrown value to the structural CRM error shape. */
export function isCrmErrorLike(error: unknown): error is CrmErrorLike {
  return (
    !!error &&
    typeof error === "object" &&
    "status" in error &&
    typeof (error as { status: unknown }).status === "number"
  );
}

/**
 * Parsed response body attached to a thrown `CrmClientError`, when the server
 * returned JSON. Use this to read structured error detail that the flat
 * `message` does not carry (e.g. import `data.errors`, zod `error.details`).
 */
export function crmErrorPayload(error: unknown): unknown {
  if (!isCrmErrorLike(error)) return undefined;
  return (error as { payload?: unknown }).payload;
}

/**
 * Backend 403 messages that mean the signed-in account may not use the HRMS
 * portal at all (as opposed to a per-action forbidden). Emitted by the HRMS
 * access middleware and the self-profile handler.
 */
export const HRMS_ACCESS_DENIED_MESSAGES = [
  "HRMS app access is disabled for this account.",
  "An active HRMS employee profile is required.",
] as const;

/**
 * True when an error is an explicit HRMS app-access denial (HTTP 403 with one
 * of {@link HRMS_ACCESS_DENIED_MESSAGES}). Use this to render a clear
 * "access disabled" screen instead of a redirect loop or per-page errors.
 */
export function isHrmsAccessDeniedError(error: unknown): boolean {
  if (!isCrmErrorLike(error) || error.status !== 403) return false;
  const message = String(error.message ?? "").toLowerCase();
  return HRMS_ACCESS_DENIED_MESSAGES.some((known) =>
    message.includes(known.toLowerCase()),
  );
}

/**
 * Extract a human-readable message from an arbitrary backend error payload.
 *
 * Resolution order:
 *  1. top-level `message` string (legacy CRM)
 *  2. top-level `error` string
 *  3. nested `error.message` string (HRMS backend)
 *  4. the raw string body, if the response was not JSON
 *  5. `fallback`
 */
export function extractApiErrorMessage(
  payload: unknown,
  fallback = "Request failed.",
): string {
  if (typeof payload === "string") {
    return payload.trim() || fallback;
  }
  if (!payload || typeof payload !== "object") {
    return fallback;
  }

  const body = payload as Record<string, unknown>;

  const direct = body.message;
  if (typeof direct === "string" && direct.trim()) return direct;

  const errorField = body.error;
  if (typeof errorField === "string" && errorField.trim()) return errorField;
  if (errorField && typeof errorField === "object") {
    const nested = (errorField as Record<string, unknown>).message;
    if (typeof nested === "string" && nested.trim()) return nested;
  }

  return fallback;
}
