"use client";

import type { Route } from "next";
import { useCallback, useEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarCheckIcon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DatePicker } from "@/components/shared/date-picker";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-error";
import {
  formatWorkDate,
  getJakartaDateString,
  isWorkDateToday,
} from "@/lib/date";
import {
  useAttendanceList,
  useDailySummary,
} from "@/features/attendance/hooks/use-attendance";
import { createAttendanceColumns } from "./attendance-columns";
import { AttendanceMobileCard } from "./attendance-mobile-card";
import type { AttendanceRecord } from "@/types/models";

const EMPTY_ATTENDANCE: AttendanceRecord[] = [];

export function AttendanceContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const dateParam = searchParams.get("date") ?? "";
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const today = getJakartaDateString();
  // The screen is always scoped to one workday; no date param means today.
  const selectedDate = dateParam || today;
  const isToday = isWorkDateToday(selectedDate);

  const replaceParams = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const next = new URLSearchParams(searchParams);
      mutate(next);
      const query = next.toString();
      router.replace((query ? `${pathname}?${query}` : pathname) as Route, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const query = useAttendanceList({
    date: selectedDate,
    page: pageParam,
  });
  const summaryQuery = useDailySummary(selectedDate);
  const summary = summaryQuery.data;

  useEffect(() => {
    if (query.data && pageParam > query.data.totalPages) {
      replaceParams((next) => {
        if (query.data && query.data.totalPages <= 1) next.delete("page");
        else next.set("page", String(query.data?.totalPages ?? 1));
      });
    }
  }, [pageParam, query.data, replaceParams]);

  const from = useMemo(() => {
    const search = searchParams.toString();
    return search ? `${pathname}?${search}` : pathname;
  }, [pathname, searchParams]);

  const columns = useMemo(() => createAttendanceColumns({ from }), [from]);

  function updateDate(value: string | undefined) {
    replaceParams((next) => {
      // Clearing the picker falls back to today.
      if (value && value !== today) next.set("date", value);
      else next.delete("date");
      next.delete("page");
    });
  }

  function goToPage(pageIndex: number) {
    replaceParams((next) => {
      const nextPage = pageIndex + 1;
      if (nextPage <= 1) next.delete("page");
      else next.set("page", String(nextPage));
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Absensi Harian"
        description={`${formatWorkDate(selectedDate)}${isToday ? " · Hari ini" : ""}`}
        actions={<DatePicker value={selectedDate} onChange={updateDate} />}
      />

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {summaryQuery.isPending && !summary ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl" />
          ))
        ) : summaryQuery.isError ? (
          <p className="text-sm text-muted-foreground sm:col-span-2 lg:col-span-4">
            Ringkasan harian tidak dapat dimuat:{" "}
            {getErrorMessage(summaryQuery.error)}
          </p>
        ) : (
          summary && (
            <>
              <StatCard
                label="Hadir"
                value={summary.present}
                tone="success"
                compact
              />
              <StatCard
                label="Terlambat"
                value={summary.late}
                tone="warning"
                compact
              />
              <StatCard
                label="Belum Hadir"
                value={summary.notCheckedIn}
                tone="muted"
                compact
              />
              <StatCard
                label="Perlu Approval"
                value={summary.pendingLeave}
                tone="primary"
                href="/admin/leaves"
                compact
              />
            </>
          )
        )}
      </div>

      {query.isError ? (
        <ErrorState
          title="Catatan absensi tidak dapat dimuat"
          description={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <DataTable
          columns={columns}
          data={query.data?.items ?? EMPTY_ATTENDANCE}
          isLoading={query.isPending}
          pageIndex={pageParam - 1}
          pageSize={query.data?.pageSize ?? 10}
          pageCount={query.data?.totalPages ?? 1}
          total={query.data?.total ?? 0}
          onPageChange={goToPage}
          mobileRow={(record) => <AttendanceMobileCard record={record} from={from} />}
          emptyState={
            <EmptyState
              icon={CalendarCheckIcon}
              title="Belum ada yang absen pada tanggal ini."
              description="Catatan muncul setelah karyawan melakukan check-in."
              className="border-0 bg-transparent"
            />
          }
        />
      )}
    </div>
  );
}
