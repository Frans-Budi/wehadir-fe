"use client";

import type { Route } from "next";
import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  AlarmClockOffIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCorrectionsList } from "@/features/attendance/hooks/use-attendance";
import { getErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import type { AttendanceCorrectionStatus } from "@/types/models";
import { CorrectionCard } from "./correction-card";

const STATUS_TABS = [
  { value: "pending", label: "Menunggu" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
  { value: "all", label: "Semua" },
] as const satisfies ReadonlyArray<{
  value: AttendanceCorrectionStatus | "all";
  label: string;
}>;

const EMPTY_COPY: Record<
  AttendanceCorrectionStatus | "all",
  { icon: IconSvgElement; title: string; description: string }
> = {
  pending: {
    icon: Clock01Icon,
    title: "Tidak ada pengajuan yang menunggu",
    description: "Pengajuan lupa absen baru dari karyawan akan muncul di sini.",
  },
  approved: {
    icon: CheckmarkCircle02Icon,
    title: "Belum ada pengajuan disetujui",
    description: "Pengajuan lupa absen yang kamu setujui akan muncul di sini.",
  },
  rejected: {
    icon: CancelCircleIcon,
    title: "Belum ada pengajuan ditolak",
    description: "Pengajuan lupa absen yang kamu tolak akan muncul di sini.",
  },
  all: {
    icon: AlarmClockOffIcon,
    title: "Belum ada pengajuan lupa absen",
    description: "Pengajuan dari karyawan akan muncul di sini.",
  },
};

const PAGE_SIZE = 10;

function parseStatus(value: string | null): AttendanceCorrectionStatus | "all" {
  if (value === "approved" || value === "rejected" || value === "all") {
    return value;
  }
  return "pending";
}

export function CorrectionsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const updateParams = useCallback(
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

  const query = useCorrectionsList({ status: "all" });
  const items = useMemo(() => query.data?.items ?? [], [query.data]);

  const counts = useMemo(
    () => ({
      pending: items.filter((item) => item.status === "pending").length,
      approved: items.filter((item) => item.status === "approved").length,
      rejected: items.filter((item) => item.status === "rejected").length,
    }),
    [items],
  );

  const filtered = useMemo(
    () => (status === "all" ? items : items.filter((item) => item.status === status)),
    [items, status],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(pageParam, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function selectStatus(next: AttendanceCorrectionStatus | "all") {
    updateParams((params) => {
      if (next === "pending") params.delete("status");
      else params.set("status", next);
      params.delete("page");
    });
  }

  function goToPage(pageIndex: number) {
    updateParams((params) => {
      const nextPage = pageIndex + 1;
      if (nextPage <= 1) params.delete("page");
      else params.set("page", String(nextPage));
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Lupa Absen" description={`${counts.pending} menunggu persetujuan`} />

      <div className="flex flex-wrap items-center gap-2" aria-label="Filter status lupa absen">
        {STATUS_TABS.map((tab) => {
          const count = counts[tab.value as keyof typeof counts];
          const isActive = status === tab.value;

          return (
            <Button
              key={tab.value}
              variant={isActive ? "default" : "outline"}
              size="sm"
              aria-pressed={isActive}
              onClick={() => selectStatus(tab.value)}
              className="h-9 rounded-full px-4"
            >
              {tab.label}
              {count > 0 && (
                <span
                  className={cn(
                    "ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-semibold text-tabular",
                    isActive
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  {count}
                </span>
              )}
            </Button>
          );
        })}
      </div>

      {query.isPending && !query.data ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-29 rounded-2xl" />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          title="Antrean lupa absen tidak dapat dimuat"
          description={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={EMPTY_COPY[status].icon}
          title={EMPTY_COPY[status].title}
          description={EMPTY_COPY[status].description}
        />
      ) : (
        <>
          <div className="space-y-3">
            {visible.map((correction) => (
              <CorrectionCard key={correction.id} correction={correction} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => goToPage(currentPage - 2)}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.8} data-icon="inline-start" />
                Sebelumnya
              </Button>
              <span className="text-xs text-muted-foreground">
                Halaman {currentPage} dari {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => goToPage(currentPage)}
              >
                Berikutnya
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={1.8} data-icon="inline-end" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
