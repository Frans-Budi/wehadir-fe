import type { AttendanceRecord } from "@/types/models"

/**
 * Demo rule: a workday starts at 09:00 Asia/Jakarta. The PRD defers the real
 * work-hour policy (open question O3 — shifts, lateness tolerance), so this
 * constant only feeds the "Terlambat" counters until a shift policy exists.
 */
export const WORKDAY_START_MINUTES = 9 * 60
export const WORKDAY_START_LABEL = "09.00 WIB"

export type AttendanceDayStatus = "present" | "late"

/** Minutes since midnight in Asia/Jakarta. Jakarta has no DST (fixed UTC+7). */
export function getJakartaMinutesFromIso(isoDate: string): number {
  const shifted = new Date(new Date(isoDate).getTime() + 7 * 60 * 60 * 1000)
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes()
}

export function getAttendanceDayStatus(
  record: Pick<AttendanceRecord, "checkInAt">,
): AttendanceDayStatus {
  return getJakartaMinutesFromIso(record.checkInAt) > WORKDAY_START_MINUTES
    ? "late"
    : "present"
}
