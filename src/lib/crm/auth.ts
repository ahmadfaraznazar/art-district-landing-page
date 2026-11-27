/**
 * CRM authentication helpers — localStorage token + user session.
 *
 * Mirrors the conventions in API.md §3:
 *   localStorage.setItem("token", data.token);
 *   localStorage.setItem("info", JSON.stringify(data));
 */

import type { CrmLoginResponse } from "./types";

const TOKEN_KEY = "token";
const INFO_KEY = "info";

// Cookie mirror of the token so the session survives reloads (and server
// renders). Kept in sync with localStorage so either source restores the
// session. Must match the cookie the server-side guards already read:
//   src/lib/require-auth.ts / src/features/auth/server/session.ts
const AUTH_COOKIE = "auth_token";
const AUTH_COOKIE_MAX_AGE_DAYS = 30;

export class CrmClientError extends Error {
  status: number;
  /**
   * Parsed response body when the server returned JSON. Carries structured
   * error detail (e.g. import `data.errors`, zod `error.details`) that the
   * flat `message` cannot represent. `undefined` for non-JSON error bodies.
   */
  payload?: unknown;
  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "CrmClientError";
    this.status = status;
    this.payload = payload;
  }
}

// ---------------------------------------------------------------------------
// Token
// ---------------------------------------------------------------------------

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY) || readCookieToken();
}

function readCookieToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${AUTH_COOKIE}=([^;]*)`),
  );
  if (!match || !match[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

function writeCookieToken(token: string): void {
  if (typeof document === "undefined" || typeof location === "undefined") return;
  const secure =
    location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${AUTH_COOKIE}=${encodeURIComponent(token)}; Path=/; SameSite=Lax; Max-Age=${AUTH_COOKIE_MAX_AGE_DAYS * 24 * 60 * 60}${secure}`;
}

function clearCookieToken(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE}=; Path=/; SameSite=Lax; Max-Age=0`;
}

function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

// ---------------------------------------------------------------------------
// Session (user info returned by POST auth/login)
// ---------------------------------------------------------------------------

export function setSession(data: CrmLoginResponse): void {
  setToken(data.token);
  writeCookieToken(data.token);
  localStorage.setItem(INFO_KEY, JSON.stringify(data));
}

/**
 * Normalises a raw auth payload into a canonical session shape.
 *
 * The CRM is inconsistent about the given name: `POST auth/login` returns it as
 * `name`, while user records use `firstName`. Copying either into `firstName`
 * keeps every consumer (header, initial avatar) working regardless of which
 * endpoint produced the session. Stale sessions written before this ran are
 * normalised on read too, so no re-login is needed.
 */
export function normalizeSession(data: CrmLoginResponse): CrmLoginResponse {
  const firstName = data.firstName?.trim() || data.name?.trim() || "";
  const lastName = data.lastName?.trim() || "";
  return {
    ...data,
    name: data.name?.trim() || firstName,
    firstName,
    lastName,
    profileIncomplete: Boolean(data.profileIncomplete),
    missingProfileFields: Array.isArray(data.missingProfileFields)
      ? data.missingProfileFields
      : [],
  };
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(INFO_KEY);
  clearCookieToken();
}

export function updateSessionUser(updates: Partial<CrmLoginResponse>): void {
  if (typeof window === "undefined") return;
  const current = getCurrentUser();
  if (!current) return;
  const updated = { ...current, ...updates };
  localStorage.setItem(INFO_KEY, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("crm_session_updated", { detail: updated }));
}

export function getCurrentUser(): CrmLoginResponse | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(INFO_KEY);
    if (!raw) return null;
    return normalizeSession(JSON.parse(raw) as CrmLoginResponse);
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return !!getToken();
}
