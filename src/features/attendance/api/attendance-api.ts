import { api, toQueryString } from "@/lib/api-client"
import { getJakartaDateString } from "@/lib/date"
import type {
  AttendanceCorrection,
  AttendanceRecord,
  AttendanceResponse,
  DailyAttendanceSummary,
} from "@/types/models"
import type { ManualAttendanceFormValues } from "../schemas/manual-attendance.schema"
import type { LupaAbsenFormValues } from "../schemas/lupa-absen.schema"

export interface AttendanceListParams {
  date?: string
  employeeId?: string
  query?: string
  page?: number
}

function buildClockFormData(photo: File, note?: string): FormData {
  const formData = new FormData()
  formData.append("photo", photo)
  if (note && note.trim()) formData.append("note", note.trim())
  return formData
}

export const attendanceApi = {
  today: (date: string = getJakartaDateString()) =>
    api.get<AttendanceRecord | null>(
      `/api/attendance/me${toQueryString({ date })}`,
    ),

  checkIn: (photo: File, note?: string) =>
    api.postForm<AttendanceRecord>(
      "/api/attendance/check-in",
      buildClockFormData(photo, note),
    ),

  checkOut: (photo: File, note?: string) =>
    api.postForm<AttendanceRecord>(
      "/api/attendance/check-out",
      buildClockFormData(photo, note),
    ),

  /** Employee's own "lupa absen" submissions, newest first. */
  myCorrections: () =>
    api.get<{ items: AttendanceCorrection[] }>(
      "/api/attendance/corrections/me",
    ),

  /** Submit a "lupa absen" correction request to HR. */
  submitCorrection: (input: LupaAbsenFormValues) =>
    api.post<AttendanceCorrection>("/api/attendance/corrections", input),

  list: (params: AttendanceListParams = {}) =>
    api.get<AttendanceResponse>(`/api/attendance${toQueryString(params)}`),

  get: (attendanceId: string) =>
    api.get<AttendanceRecord>(`/api/attendance/${attendanceId}`),

  photoUrl: (attendanceId: string) =>
    api.get<{ url: string; expiresAt: string }>(
      `/api/attendance/${attendanceId}/photo-url`,
    ),

  dailySummary: (date: string) =>
    api.get<DailyAttendanceSummary>(
      `/api/attendance/daily-summary${toQueryString({ date })}`,
    ),

  manualInput: (input: ManualAttendanceFormValues) =>
    api.post<AttendanceRecord>("/api/attendance/manual", input),
}

export const attendanceKeys = {
  all: ["attendance"] as const,
  lists: () => [...attendanceKeys.all, "list"] as const,
  list: (params: AttendanceListParams) =>
    [...attendanceKeys.lists(), params] as const,
  me: (date: string) => [...attendanceKeys.all, "me", date] as const,
  corrections: () => [...attendanceKeys.all, "corrections"] as const,
  myCorrections: () => [...attendanceKeys.corrections(), "me"] as const,
  detail: (attendanceId: string) =>
    [...attendanceKeys.all, "detail", attendanceId] as const,
  dailySummaries: () => [...attendanceKeys.all, "daily-summary"] as const,
  dailySummary: (date: string) =>
    [...attendanceKeys.dailySummaries(), date] as const,
}
