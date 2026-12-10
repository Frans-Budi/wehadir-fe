import type { Route } from "next";
import { isWithinPath } from "@/lib/path";

export function getLeaveDetailHref(leaveId: string, from?: string): Route {
  const base = `/admin/leaves/${leaveId}` as Route;

  if (from && isWithinPath(from, "/admin/leaves")) {
    const search = new URLSearchParams({ from });
    return `${base}?${search.toString()}` as Route;
  }

  return base;
}
