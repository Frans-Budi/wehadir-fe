import { api, toQueryString } from "@/lib/api-client";
import { getJakartaDateString } from "@/lib/date";
import type {
  AttendanceCorrection,
  AttendanceCorrectionStatus,
  AttendanceRecord,
  AttendanceResponse,
  DailyAttendanceSummary,
} from "@/types/models";
import type { LupaAbsenFormValues } from "../schemas/lupa-absen.schema";

export interface AttendanceListParams {
  date?: string;
  employeeId?: string;
  query?: string;
  page?: number;
  pageSize?: number;
}

export interface CorrectionListParams {
  status?: AttendanceCorrectionStatus | "all";
}

export type CorrectionDecision = Exclude<AttendanceCorrectionStatus, "pending">;

function buildClockFormData(photo: File, note?: string): FormData {
  const formData = new FormData();
  formData.append("photo", photo);
  if (note && note.trim()) formData.append("note", note.trim());
  return formData;
}

export const attendanceApi = {
  today: (date: string = getJakartaDateString()) =>
    api.get<AttendanceRecord | null>(`/api/attendance/me${toQueryString({ date })}`),

  checkIn: (photo: File, note?: string) =>
    api.postForm<AttendanceRecord>("/api/attendance/check-in", buildClockFormData(photo, note)),

  checkOut: (photo: File, note?: string) =>
    api.postForm<AttendanceRecord>("/api/attendance/check-out", buildClockFormData(photo, note)),

  /** Employee's own "lupa absen" submissions, newest first. */
  myCorrections: () => api.get<{ items: AttendanceCorrection[] }>("/api/attendance/corrections/me"),

  /** Employee's own attendance records, newest work date first. */
  history: () => api.get<{ items: AttendanceRecord[] }>("/api/attendance/history"),

  /** Submit a "lupa absen" correction request to HR. */
  submitCorrection: (input: LupaAbsenFormValues) =>
    api.post<AttendanceCorrection>("/api/attendance/corrections", input),

  listCorrections: (params: CorrectionListParams = {}) =>
    api.get<{ items: AttendanceCorrection[] }>(
      `/api/attendance/corrections${toQueryString(params)}`,
    ),

  decideCorrection: (correctionId: string, status: CorrectionDecision) =>
    api.patch<AttendanceCorrection>(`/api/attendance/corrections/${correctionId}`, {
      status,
    }),

  list: (params: AttendanceListParams = {}) =>
    api.get<AttendanceResponse>(`/api/attendance${toQueryString(params)}`),

  get: (attendanceId: string) => api.get<AttendanceRecord>(`/api/attendance/${attendanceId}`),

  photoUrl: (attendanceId: string) =>
    api.get<{ url: string; expiresAt: string }>(`/api/attendance/${attendanceId}/photo-url`),

  dailySummary: (date: string) =>
    api.get<DailyAttendanceSummary>(`/api/attendance/daily-summary${toQueryString({ date })}`),
};

export const attendanceKeys = {
  all: ["attendance"] as const,
  lists: () => [...attendanceKeys.all, "list"] as const,
  list: (params: AttendanceListParams) => [...attendanceKeys.lists(), params] as const,
  me: (date: string) => [...attendanceKeys.all, "me", date] as const,
  history: () => [...attendanceKeys.all, "history"] as const,
  corrections: () => [...attendanceKeys.all, "corrections"] as const,
  myCorrections: () => [...attendanceKeys.corrections(), "me"] as const,
  correctionLists: () => [...attendanceKeys.corrections(), "list"] as const,
  correctionList: (params: CorrectionListParams) =>
    [...attendanceKeys.correctionLists(), params] as const,
  detail: (attendanceId: string) => [...attendanceKeys.all, "detail", attendanceId] as const,
  dailySummaries: () => [...attendanceKeys.all, "daily-summary"] as const,
  dailySummary: (date: string) => [...attendanceKeys.dailySummaries(), date] as const,
};
