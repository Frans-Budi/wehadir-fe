"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { getJakartaDateString } from "@/lib/date"
import type { AttendanceRecord } from "@/types/models"
import {
  attendanceApi,
  attendanceKeys,
  type AttendanceListParams,
} from "../api/attendance-api"
import type { ManualAttendanceFormValues } from "../schemas/manual-attendance.schema"
import type { LupaAbsenFormValues } from "../schemas/lupa-absen.schema"

export function useTodayAttendance(date: string = getJakartaDateString()) {
  return useQuery({
    queryKey: attendanceKeys.me(date),
    queryFn: () => attendanceApi.today(date),
    staleTime: 0,
  })
}

export function useAttendanceList(params: AttendanceListParams) {
  return useQuery({
    queryKey: attendanceKeys.list(params),
    queryFn: () => attendanceApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useAttendanceDetail(attendanceId: string | undefined) {
  return useQuery({
    queryKey: attendanceKeys.detail(attendanceId ?? ""),
    queryFn: () => attendanceApi.get(attendanceId as string),
    enabled: Boolean(attendanceId),
  })
}

export function useCheckIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ photo, note }: { photo: File; note?: string }) =>
      attendanceApi.checkIn(photo, note),
    onSuccess: (record: AttendanceRecord) => {
      queryClient.setQueryData(attendanceKeys.me(record.workDate), record)
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.all })
    },
  })
}

export function useCheckOut() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ photo, note }: { photo: File; note?: string }) =>
      attendanceApi.checkOut(photo, note),
    onSuccess: (record: AttendanceRecord) => {
      queryClient.setQueryData(attendanceKeys.me(record.workDate), record)
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.all })
    },
  })
}

export function useMyCorrections() {
  return useQuery({
    queryKey: attendanceKeys.myCorrections(),
    queryFn: attendanceApi.myCorrections,
  })
}

export function useSubmitCorrection() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: LupaAbsenFormValues) =>
      attendanceApi.submitCorrection(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.corrections(),
      })
    },
  })
}

export function useDailySummary(date: string) {
  return useQuery({
    queryKey: attendanceKeys.dailySummary(date),
    queryFn: () => attendanceApi.dailySummary(date),
  })
}

export function useCreateManualAttendance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ManualAttendanceFormValues) =>
      attendanceApi.manualInput(input),
    onSuccess: (record: AttendanceRecord) => {
      queryClient.setQueryData(attendanceKeys.detail(record.id), record)
      // Manual records change both the list and the daily rollup counts.
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.all })
    },
  })
}
