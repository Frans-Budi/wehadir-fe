"use client";

import type { Route } from "next";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  File01Icon,
  FilterIcon,
  LockKeyIcon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { ReadOnlyBadge } from "@/components/shared/badges";
import { StatCard } from "@/components/shared/stat-card";
import { SearchInput } from "@/components/shared/search-input";
import { DatePicker } from "@/components/shared/date-picker";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getErrorMessage } from "@/lib/api-error";
import { getJakartaDateString } from "@/lib/date";
import { useAttendanceList } from "@/features/attendance/hooks/use-attendance";
import { createAttendanceColumns } from "./attendance-columns";
import { AttendanceMobileCard } from "./attendance-mobile-card";
import type { AttendanceRecord } from "@/types/models";

const EMPTY_ATTENDANCE: AttendanceRecord[] = [];

export function AttendanceContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const queryParam = searchParams.get("q") ?? "";
  const dateParam = searchParams.get("date") ?? "";
  const pageParam = Math.max(
    1,
    Number(searchParams.get("page") ?? "1") || 1,
  );

  const [searchInput, setSearchInput] = useState(queryParam);
  const debouncedSearch = useDebouncedValue(searchInput);
  const today = getJakartaDateString();

  // Keep the URL as the source of truth so filters survive refresh and back.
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
    date: dateParam || undefined,
    query: queryParam || undefined,
    page: pageParam,
  });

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

  const summary = query.data?.summary;
  const hasFilters = Boolean(queryParam) || Boolean(dateParam);

  function updateDate(value: string | undefined) {
    replaceParams((next) => {
      if (value) next.set("date", value);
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
        eyebrow="Review absensi"
        title="Absensi"
        description="Tinjau bukti check-in karyawan berdasarkan tanggal dan nama atau kode. Catatan absensi bersifat hanya baca."
        actions={<ReadOnlyBadge />}
      />

      <Alert className="border-primary/20 bg-primary/5">
        <HugeiconsIcon icon={LockKeyIcon} strokeWidth={1.8} />
        <AlertTitle>HR dapat meninjau, tidak dapat mengubah</AlertTitle>
        <AlertDescription>
          Tidak ada kontrol edit atau hapus pada layar ini. Koreksi absensi
          memerlukan alur terpisah di masa mendatang.
        </AlertDescription>
      </Alert>

      <div className="grid gap-3 sm:grid-cols-3">
        {query.isPending && !query.data ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard
              label="Total catatan"
              value={summary?.total ?? "—"}
              hint="Seluruh absensi tersimpan"
              icon={File01Icon}
            />
            <StatCard
              label="Check-in hari ini"
              value={summary?.today ?? "—"}
              hint="Sejak 00.00 WIB"
              icon={Calendar03Icon}
              tone="success"
            />
            <StatCard
              label="Hasil filter"
              value={query.data?.total ?? "—"}
              hint={hasFilters ? "Sesuai filter aktif" : "Tanpa filter"}
              icon={FilterIcon}
              tone="muted"
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Cari nama atau kode karyawan…"
          className="lg:max-w-xs"
        />
        <div className="flex flex-wrap items-center gap-2">
          <DatePicker value={dateParam || undefined} onChange={updateDate} />
          <Button
            variant={dateParam === today ? "secondary" : "outline"}
            size="sm"
            className="h-10"
            onClick={() => updateDate(today)}
            disabled={dateParam === today}
          >
            <HugeiconsIcon
              icon={Calendar03Icon}
              strokeWidth={1.8}
              data-icon="inline-start"
            />
            Hari ini
          </Button>
          {hasFilters && (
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
          mobileRow={(record) => (
            <AttendanceMobileCard record={record} from={from} />
          )}
          emptyState={
            <EmptyState
              icon={hasFilters ? FilterIcon : Calendar03Icon}
              title={
                hasFilters
                  ? "Tidak ada absensi yang cocok"
                  : "Belum ada catatan absensi"
              }
              description={
                hasFilters
                  ? "Ubah tanggal atau kata kunci, lalu coba lagi."
                  : "Catatan akan muncul setelah karyawan mengirim check-in."
              }
              className="border-0 bg-transparent"
              action={
                hasFilters ? (
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    Hapus filter
                  </Button>
                ) : undefined
              }
            />
          }
        />
      )}
    </div>
  );
}
