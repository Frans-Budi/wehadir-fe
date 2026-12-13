"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJakartaDateString } from "@/lib/date";
import type { AttendanceRecord } from "@/types/models";
import {
  attendanceApi,
  attendanceKeys,
  type AttendanceListParams,
  type CorrectionDecision,
  type CorrectionListParams,
} from "../api/attendance-api";
import type { LupaAbsenFormValues } from "../schemas/lupa-absen.schema";

export function useTodayAttendance(date: string = getJakartaDateString()) {
  return useQuery({
    queryKey: attendanceKeys.me(date),
    queryFn: () => attendanceApi.today(date),
    staleTime: 0,
  });
}

export function useAttendanceList(params: AttendanceListParams) {
  return useQuery({
    queryKey: attendanceKeys.list(params),
    queryFn: () => attendanceApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAttendanceDetail(attendanceId: string | undefined) {
  return useQuery({
    queryKey: attendanceKeys.detail(attendanceId ?? ""),
    queryFn: () => attendanceApi.get(attendanceId as string),
    enabled: Boolean(attendanceId),
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ photo, note }: { photo: File; note?: string }) =>
      attendanceApi.checkIn(photo, note),
    onSuccess: (record: AttendanceRecord) => {
      queryClient.setQueryData(attendanceKeys.me(record.workDate), record);
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });
}

export function useCheckOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ photo, note }: { photo: File; note?: string }) =>
      attendanceApi.checkOut(photo, note),
    onSuccess: (record: AttendanceRecord) => {
      queryClient.setQueryData(attendanceKeys.me(record.workDate), record);
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });
}

export function useMyCorrections() {
  return useQuery({
    queryKey: attendanceKeys.myCorrections(),
    queryFn: attendanceApi.myCorrections,
    // HR decisions happen on another device; refresh when the tab regains focus.
    refetchOnWindowFocus: true,
  });
}

export function useMyAttendanceHistory() {
  return useQuery({
    queryKey: attendanceKeys.history(),
    queryFn: attendanceApi.history,
    refetchOnWindowFocus: true,
  });
}

export function useCorrectionsList(params: CorrectionListParams) {
  return useQuery({
    queryKey: attendanceKeys.correctionList(params),
    queryFn: () => attendanceApi.listCorrections(params),
  });
}

export function useDecideCorrection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ correctionId, status }: { correctionId: string; status: CorrectionDecision }) =>
      attendanceApi.decideCorrection(correctionId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.corrections(),
      });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.lists(),
      });
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.dailySummaries(),
      });
    },
  });
}

export function useSubmitCorrection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: LupaAbsenFormValues) => attendanceApi.submitCorrection(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: attendanceKeys.corrections(),
      });
    },
  });
}

export function useDailySummary(date: string) {
  return useQuery({
    queryKey: attendanceKeys.dailySummary(date),
    queryFn: () => attendanceApi.dailySummary(date),
  });
}
