import { api, toQueryString } from "@/lib/api-client"
import type { LeaveRequest, LeavesResponse, LeaveStatus } from "@/types/models"
import type { LeaveRequestFormValues } from "../schemas/leave-request.schema"

export interface LeaveListParams {
  status?: LeaveStatus | "all"
  page?: number
}

export type LeaveDecision = Exclude<LeaveStatus, "pending">

export const leavesApi = {
  list: (params: LeaveListParams = {}) =>
    api.get<LeavesResponse>(`/api/leaves${toQueryString(params)}`),

  get: (leaveId: string) => api.get<LeaveRequest>(`/api/leaves/${leaveId}`),

  /** Employee submits a new cuti/izin/sakit request (status becomes pending). */
  create: (input: LeaveRequestFormValues) =>
    api.post<LeaveRequest>("/api/leaves", input),

  /** HR decision on a pending request. `approved` or `rejected` only. */
  decide: (leaveId: string, status: LeaveDecision) =>
    api.patch<LeaveRequest>(`/api/leaves/${leaveId}`, { status }),
}

export const leavesKeys = {
  all: ["leaves"] as const,
  lists: () => [...leavesKeys.all, "list"] as const,
  list: (params: LeaveListParams) => [...leavesKeys.lists(), params] as const,
  detail: (leaveId: string) => [...leavesKeys.all, "detail", leaveId] as const,
}
