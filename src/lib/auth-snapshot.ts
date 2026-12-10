import type { AuthResponse, AuthUser } from "@/types/models";

export const AUTH_SNAPSHOT_COOKIE = "absensi-wfh-auth-snapshot";

const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const ANONYMOUS_SNAPSHOT_VALUE = "anonymous";

export interface AuthSnapshot {
  auth: AuthResponse | null;
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") return false;

  const user = value as Partial<AuthUser>;

  return (
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    (user.role === "employee" || user.role === "hr_admin") &&
    isNullableString(user.employeeId) &&
    isNullableString(user.employeeCode) &&
    isNullableString(user.companyId) &&
    isNullableString(user.companyName)
  );
}

function isAuthResponse(value: unknown): value is AuthResponse {
  if (!value || typeof value !== "object") return false;

  return isAuthUser((value as { user?: unknown }).user);
}

export function parseAuthSnapshot(value: string | null | undefined): AuthSnapshot | null {
  if (!value) return null;
  if (value === ANONYMOUS_SNAPSHOT_VALUE) return { auth: null };

  try {
    const parsed: unknown = JSON.parse(value);
    if (isAuthResponse(parsed)) return { auth: parsed };
  } catch {}

  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(value));
    return isAuthResponse(parsed) ? { auth: parsed } : null;
  } catch {
    return null;
  }
}

function writeSnapshotValue(value: string): void {
  if (typeof document === "undefined") return;

  const secure = window.location.protocol === "https:" ? "; Secure" : "";

  document.cookie = `${AUTH_SNAPSHOT_COOKIE}=${value}; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

export function writeAuthSnapshot(user: AuthUser): void {
  writeSnapshotValue(encodeURIComponent(JSON.stringify({ user })));
}

export function writeAnonymousSnapshot(): void {
  writeSnapshotValue(ANONYMOUS_SNAPSHOT_VALUE);
}
