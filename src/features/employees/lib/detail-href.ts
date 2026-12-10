import type { Route } from "next"
import { isWithinPath } from "@/lib/path"

/**
 * Deep-linkable employee detail URL. `from` keeps the list context
 * (search/filter/page) so the back button returns to the same view.
 */
export function getEmployeeDetailHref(employeeId: string, from?: string): Route {
  const base = `/admin/employees/${employeeId}` as Route

  if (from && isWithinPath(from, "/admin/employees")) {
    const search = new URLSearchParams({ from })
    return `${base}?${search.toString()}` as Route
  }

  return base
}
