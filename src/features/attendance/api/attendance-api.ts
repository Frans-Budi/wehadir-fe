import { api, toQueryString } from "@/lib/api-client"
import { getJakartaDateString } from "@/lib/date"
import type { AttendanceRecord, AttendanceResponse } from "@/types/models"

export interface AttendanceListParams {
  date?: string
  employeeId?: string
  query?: string
  page?: number
}

export const attendanceApi = {
  today: (date: string = getJakartaDateString()) =>
    api.get<AttendanceRecord | null>(
      `/api/attendance/me${toQueryString({ date })}`,
    ),

  checkIn: (photo: File) => {
    const formData = new FormData()
    formData.append("photo", photo)
    return api.postForm<AttendanceRecord>("/api/attendance/check-in", formData)
  },

  list: (params: AttendanceListParams = {}) =>
    api.get<AttendanceResponse>(`/api/attendance${toQueryString(params)}`),

  get: (attendanceId: string) =>
    api.get<AttendanceRecord>(`/api/attendance/${attendanceId}`),

  photoUrl: (attendanceId: string) =>
    api.get<{ url: string; expiresAt: string }>(
      `/api/attendance/${attendanceId}/photo-url`,
    ),
}

export const attendanceKeys = {
  all: ["attendance"] as const,
  lists: () => [...attendanceKeys.all, "list"] as const,
  list: (params: AttendanceListParams) =>
    [...attendanceKeys.lists(), params] as const,
  me: (date: string) => [...attendanceKeys.all, "me", date] as const,
  detail: (attendanceId: string) =>
    [...attendanceKeys.all, "detail", attendanceId] as const,
}
