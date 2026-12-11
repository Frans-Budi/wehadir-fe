"use client"

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { attendanceKeys } from "@/features/attendance/api/attendance-api"
import {
  leavesApi,
  leavesKeys,
  type LeaveCreateInput,
  type LeaveDecision,
  type LeaveListParams,
} from "../api/leaves-api"

export function useLeaves(params: LeaveListParams) {
  return useQuery({
    queryKey: leavesKeys.list(params),
    queryFn: () => leavesApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useLeaveDetail(leaveId: string | undefined) {
  return useQuery({
    queryKey: leavesKeys.detail(leaveId ?? ""),
    queryFn: () => leavesApi.get(leaveId as string),
    enabled: Boolean(leaveId),
  })
}

export function useCreateLeave() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: LeaveCreateInput) => leavesApi.create(input),
    onSuccess: () => {
      // A new request changes the employee tabs and the HR rollup counts.
      void queryClient.invalidateQueries({ queryKey: leavesKeys.all })
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.dailySummaries(),
      })
    },
  })
}

export function useDecideLeave() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      leaveId,
      status,
    }: {
      leaveId: string
      status: LeaveDecision
    }) => leavesApi.decide(leaveId, status),
    onSuccess: () => {
      // Decisions change the leaves tabs and the "Perlu Approval" rollup.
      void queryClient.invalidateQueries({ queryKey: leavesKeys.all })
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.dailySummaries(),
      })
    },
  })
}
