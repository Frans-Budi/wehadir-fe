import type { Route } from "next";
import { isWithinPath } from "@/lib/path";

export function getLeaveDetailHref(leaveId: string, from?: string): Route {
  return buildLeaveDetailHref("/admin/leaves", leaveId, from);
}

export function getMyLeaveDetailHref(leaveId: string, from?: string): Route {
  return buildLeaveDetailHref("/leaves", leaveId, from);
}

function buildLeaveDetailHref(base: string, leaveId: string, from?: string): Route {
  const url = `${base}/${leaveId}` as Route;

  if (from && isWithinPath(from, base)) {
    const search = new URLSearchParams({ from });
    return `${url}?${search.toString()}` as Route;
  }

  return url;
}
