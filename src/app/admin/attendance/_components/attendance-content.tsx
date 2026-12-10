"use client";

import type { Route } from "next";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  CalendarCheckIcon,
  CalendarOffIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  RefreshIcon,
  SearchIcon,
  UserMinusIcon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { SearchInput } from "@/components/shared/search-input";
import { DatePicker } from "@/components/shared/date-picker";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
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
import { WORKDAY_START_LABEL } from "@/features/attendance/lib/status";
import { createAttendanceColumns } from "./attendance-columns";
import { AttendanceMobileCard } from "./attendance-mobile-card";
import { ManualInputDialog } from "./manual-input-dialog";
import type { AttendanceRecord } from "@/types/models";

const EMPTY_ATTENDANCE: AttendanceRecord[] = [];

export function AttendanceContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const queryParam = searchParams.get("q") ?? "";
  const dateParam = searchParams.get("date") ?? "";
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const [searchInput, setSearchInput] = useState(queryParam);
  const debouncedSearch = useDebouncedValue(searchInput);
  const today = getJakartaDateString();
  // The screen is always scoped to one workday; no date param means today.
  const selectedDate = dateParam || today;
  const isToday = isWorkDateToday(selectedDate);
  const [manualOpen, setManualOpen] = useState(false);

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

  useEffect(() => {
    const normalized = debouncedSearch.trim();
    if (normalized === queryParam) return;

    replaceParams((next) => {
      if (normalized) next.set("q", normalized);
      else next.delete("q");
      next.delete("page");
    });
  }, [debouncedSearch, queryParam, replaceParams]);

  const query = useAttendanceList({
    date: selectedDate,
    query: queryParam || undefined,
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

  const hasSearch = Boolean(queryParam);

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

  function resetFilters() {
    setSearchInput("");
    // Keep `q` for the debounce effect to clear once the input settles; this
    // avoids the stale debounced value writing it back into the URL.
    replaceParams((next) => {
      next.delete("date");
      next.delete("page");
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Absensi Harian"
        description={`${formatWorkDate(selectedDate)}${isToday ? " · Hari ini" : ""}`}
        actions={
          <>
            <DatePicker value={selectedDate} onChange={updateDate} />
            <Button onClick={() => setManualOpen(true)}>
              <HugeiconsIcon
                icon={Add01Icon}
                strokeWidth={1.8}
                data-icon="inline-start"
              />
              Input Manual
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summaryQuery.isPending && !summary ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-[132px] rounded-2xl" />
          ))
        ) : summaryQuery.isError ? (
          <p className="text-sm text-muted-foreground sm:col-span-2 xl:col-span-4">
            Ringkasan harian tidak dapat dimuat:{" "}
            {getErrorMessage(summaryQuery.error)}
          </p>
        ) : (
          summary && (
            <>
              <StatCard
                label="Hadir"
                value={summary.present}
                hint="Check-in tepat waktu"
                icon={CheckmarkCircle02Icon}
                tone="success"
              />
              <StatCard
                label="Terlambat"
                value={summary.late}
                hint={`Check-in setelah ${WORKDAY_START_LABEL}`}
                icon={Clock01Icon}
                tone="warning"
              />
              <StatCard
                label="Belum Hadir"
                value={summary.notCheckedIn}
                hint="Belum ada catatan masuk"
                icon={UserMinusIcon}
                tone="muted"
              />
              <StatCard
                label="Perlu Approval"
                value={summary.pendingLeave}
                hint="Cuti/izin menunggu keputusan"
                icon={CalendarOffIcon}
                tone="primary"
                href="/admin/leaves"
              />
            </>
          )
        )}
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Cari nama atau kode karyawan…"
          className="lg:max-w-xs"
        />
        {hasSearch && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <HugeiconsIcon
              icon={RefreshIcon}
              strokeWidth={1.8}
              data-icon="inline-start"
            />
            Reset
          </Button>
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
              icon={hasSearch ? SearchIcon : CalendarCheckIcon}
              title={
                hasSearch
                  ? "Tidak ada absensi yang cocok"
                  : "Belum ada yang absen pada tanggal ini."
              }
              description={
                hasSearch
                  ? "Ubah kata kunci, lalu coba lagi."
                  : "Catatan muncul setelah karyawan check-in atau HR menambahkan input manual."
              }
              className="border-0 bg-transparent"
              action={
                hasSearch ? (
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    Hapus pencarian
                  </Button>
                ) : undefined
              }
            />
          }
        />
      )}

      <ManualInputDialog
        open={manualOpen}
        onOpenChange={setManualOpen}
        workDate={selectedDate}
      />
    </div>
  );
}
