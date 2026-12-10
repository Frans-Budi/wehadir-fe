import type { Route } from "next";
import { isWithinPath } from "@/lib/path";
import type { Role } from "@/types/models";

export function getRoleHome(role: Role): Route {
  return role === "hr_admin" ? "/admin/employees" : "/check-in";
}

export function getSafeRedirect(role: Role, from?: string | null): Route {
  if (from) {
    if (role === "hr_admin" && isWithinPath(from, "/admin")) {
      return from as Route;
    }
    if (role === "employee" && isWithinPath(from, "/check-in")) {
      return from as Route;
    }
  }

  return getRoleHome(role);
}
