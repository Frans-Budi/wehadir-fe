import { api, toQueryString } from "@/lib/api-client";
import type {
  LeaveDurationType,
  LeaveRequest,
  LeavesResponse,
  LeaveStatus,
  LeaveType,
} from "@/types/models";

export interface LeaveListParams {
  status?: LeaveStatus | "all";
  page?: number;
}

export interface LeaveCreateInput {
  type: LeaveType;
  durationType: LeaveDurationType;
  startDate: string;
  endDate: string;
  startTime?: string | null;
  endTime?: string | null;
  reason: string;
  attachmentUrl: string | null;
}

export type LeaveDecision = Exclude<LeaveStatus, "pending">;

export const leavesApi = {
  list: (params: LeaveListParams = {}) =>
    api.get<LeavesResponse>(`/api/leaves${toQueryString(params)}`),

  get: (leaveId: string) => api.get<LeaveRequest>(`/api/leaves/${leaveId}`),

  /** Employee submits a new cuti/izin/sakit request (status becomes pending). */
  create: (input: LeaveCreateInput) => {
    const payload = {
      type: input.type,
      durationType: input.durationType,
      startDate: input.startDate,
      endDate: input.durationType === "hour" ? input.startDate : input.endDate,
      startTime: input.durationType === "hour" ? (input.startTime ?? undefined) : undefined,
      endTime: input.durationType === "hour" ? (input.endTime ?? undefined) : undefined,
      reason: input.reason,
      attachmentUrl: input.attachmentUrl ?? null,
    };

    return api.post<LeaveRequest>("/api/leaves", payload);
  },

  /** HR decision on a pending request. `approved` or `rejected` only. */
  decide: (leaveId: string, status: LeaveDecision) =>
    api.patch<LeaveRequest>(`/api/leaves/${leaveId}`, { status }),
};

export const leavesKeys = {
  all: ["leaves"] as const,
  lists: () => [...leavesKeys.all, "list"] as const,
  list: (params: LeaveListParams) => [...leavesKeys.lists(), params] as const,
  detail: (leaveId: string) => [...leavesKeys.all, "detail", leaveId] as const,
};
