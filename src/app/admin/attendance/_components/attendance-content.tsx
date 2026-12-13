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
  useCorrectionsList,
  useDailySummary,
} from "@/features/attendance/hooks/use-attendance";
import {
  buildDailyAttendanceRows,
} from "@/features/attendance/lib/daily-rows";
import { createAttendanceColumns } from "./attendance-columns";
import { AttendanceMobileCard } from "./attendance-mobile-card";

const DAY_PAGE_SIZE = 100;
const PAGE_SIZE = 10;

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
    page: 1,
    pageSize: DAY_PAGE_SIZE,
  });
  const correctionsQuery = useCorrectionsList({ status: "approved" });
  const summaryQuery = useDailySummary(selectedDate);
  const summary = summaryQuery.data;

  const rows = useMemo(
    () =>
      buildDailyAttendanceRows(
        query.data?.items ?? [],
        (correctionsQuery.data?.items ?? []).filter(
          (correction) => correction.workDate === selectedDate,
        ),
      ),
    [query.data, correctionsQuery.data, selectedDate],
  );

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(pageParam, totalPages);
  const visibleRows = rows.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    if (rows.length > 0 && pageParam > totalPages) {
      replaceParams((next) => {
        if (totalPages <= 1) next.delete("page");
        else next.set("page", String(totalPages));
      });
    }
  }, [pageParam, rows.length, totalPages, replaceParams]);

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

      {query.isError || correctionsQuery.isError ? (
        <ErrorState
          title="Catatan absensi tidak dapat dimuat"
          description={getErrorMessage(query.error ?? correctionsQuery.error)}
          onRetry={() => {
            void query.refetch();
            void correctionsQuery.refetch();
          }}
        />
      ) : (
        <DataTable
          columns={columns}
          data={visibleRows}
          isLoading={query.isPending || correctionsQuery.isPending}
          pageIndex={currentPage - 1}
          pageSize={PAGE_SIZE}
          pageCount={totalPages}
          total={rows.length}
          onPageChange={goToPage}
          mobileRow={(record) => <AttendanceMobileCard record={record} from={from} />}
          emptyState={
            <EmptyState
              icon={CalendarCheckIcon}
              title="Belum ada yang absen pada tanggal ini."
              description="Catatan muncul setelah karyawan check-in atau pengajuan lupa absennya disetujui."
              className="border-0 bg-transparent"
            />
          }
        />
      )}
    </div>
  );
}
