import type { Role } from "@/types/models";

export const paths = {
  home: "/",
  login: "/login",
  register: "/register",
  registerOtp: "/register/otp",
  forbidden: "/403",
  checkIn: "/check-in",
  admin: "/admin",
  adminEmployees: "/admin/employees",
  adminAttendance: "/admin/attendance",
  adminAttendanceDetail: (attendanceId = ":attendanceId") =>
    `/admin/attendance/${attendanceId}`,
} as const;

export function getRoleHome(role: Role): string {
  return role === "hr_admin" ? paths.adminEmployees : paths.checkIn;
}

export function isWithinPath(value: string, base: string): boolean {
  return (
    value === base ||
    value.startsWith(`${base}/`) ||
    value.startsWith(`${base}?`)
  );
}

/**
 * Only deep-link back into the area the authenticated role can actually open.
 * A stale `from` value from another role falls back to the role home.
 */
export function getSafeRedirect(role: Role, from?: string | null): string {
  if (from) {
    if (role === "hr_admin" && isWithinPath(from, paths.admin)) return from;
    if (role === "employee" && isWithinPath(from, paths.checkIn)) return from;
  }

  return getRoleHome(role);
}

export function getAttendanceDetailHref(attendanceId: string, from: string) {
  const search = new URLSearchParams({ from });
  return `${paths.adminAttendanceDetail(attendanceId)}?${search.toString()}`;
}
