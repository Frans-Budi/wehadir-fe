import type { Route } from "next";

export function getAttendanceDetailHref(attendanceId: string, from: string): Route {
  const search = new URLSearchParams({ from });
  return `/admin/attendance/${attendanceId}?${search.toString()}` as Route;
}

export function getMyAttendanceDetailHref(attendanceId: string): Route {
  return `/absensi/${attendanceId}` as Route;
}
