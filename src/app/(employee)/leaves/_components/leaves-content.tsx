"use client";

import type { Route } from "next";
import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CalendarOffIcon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLeaves } from "@/features/leaves/hooks/use-leaves";
import { getErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import type { LeaveStatus } from "@/types/models";
import { EmployeeLeaveCard } from "./employee-leave-card";
import { LeaveRequestSheet } from "./leave-request-sheet";

const STATUS_TABS = [
  { value: "pending", label: "Menunggu" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
  { value: "all", label: "Semua" },
] as const satisfies ReadonlyArray<{
  value: LeaveStatus | "all";
  label: string;
}>;

const EMPTY_COPY: Record<
  LeaveStatus | "all",
  { icon: IconSvgElement; title: string; description: string }
> = {
  pending: {
    icon: Clock01Icon,
    title: "Tidak ada pengajuan yang menunggu",
    description: "Pengajuan yang masih diproses HR akan muncul di sini.",
  },
  approved: {
    icon: CheckmarkCircle02Icon,
    title: "Belum ada pengajuan disetujui",
    description: "Pengajuan yang disetujui HR akan muncul di sini.",
  },
  rejected: {
    icon: CancelCircleIcon,
    title: "Belum ada pengajuan ditolak",
    description: "Pengajuan yang ditolak HR akan muncul di sini.",
  },
  all: {
    icon: CalendarOffIcon,
    title: "Belum ada pengajuan cuti & izin",
    description: "Ajukan cuti, izin, atau sakit lewat tombol di atas.",
  },
};

/** Menunggu is the default view, encoded by the absence of `?status=`. */
function parseStatus(value: string | null): LeaveStatus | "all" {
  if (value === "approved" || value === "rejected" || value === "all") {
    return value;
  }
  return "pending";
}

export function LeavesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const [requestSheetOpen, setRequestSheetOpen] = useState(false);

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

  const query = useLeaves({ status, page: pageParam });
  const summary = query.data?.summary;

  function selectStatus(next: LeaveStatus | "all") {
    replaceParams((params) => {
      if (next === "pending") params.delete("status");
      else params.set("status", next);
      params.delete("page");
    });
  }

  function goToPage(pageIndex: number) {
    replaceParams((params) => {
      const nextPage = pageIndex + 1;
      if (nextPage <= 1) params.delete("page");
      else params.set("page", String(nextPage));
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cuti & Izin"
        description="Ajukan cuti, izin, atau sakit, lalu pantau status persetujuannya di sini."
        actions={
          <Button onClick={() => setRequestSheetOpen(true)}>
            <HugeiconsIcon icon={CalendarOffIcon} strokeWidth={1.8} data-icon="inline-start" />
            Ajukan Cuti & Izin
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2" aria-label="Filter status pengajuan">
        {STATUS_TABS.map((tab) => {
          const count =
            tab.value === "pending"
              ? summary?.pending
              : tab.value === "approved"
                ? summary?.approved
                : tab.value === "rejected"
                  ? summary?.rejected
                  : undefined;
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
              {count !== undefined && count > 0 && (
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
            <Skeleton key={index} className="h-[116px] rounded-2xl" />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          title="Daftar pengajuan tidak dapat dimuat"
          description={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : query.data.items.length === 0 ? (
        <EmptyState
          icon={EMPTY_COPY[status].icon}
          title={EMPTY_COPY[status].title}
          description={EMPTY_COPY[status].description}
        />
      ) : (
        <>
          <div className="space-y-3">
            {query.data.items.map((leave) => (
              <EmployeeLeaveCard key={leave.id} leave={leave} />
            ))}
          </div>

          {query.data.totalPages > 1 && (
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pageParam <= 1}
                onClick={() => goToPage(pageParam - 2)}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.8} data-icon="inline-start" />
                Sebelumnya
              </Button>
              <span className="text-xs text-muted-foreground">
                Halaman {query.data.page} dari {query.data.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pageParam >= query.data.totalPages}
                onClick={() => goToPage(pageParam)}
              >
                Berikutnya
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={1.8} data-icon="inline-end" />
              </Button>
            </div>
          )}
        </>
      )}

      <LeaveRequestSheet open={requestSheetOpen} onOpenChange={setRequestSheetOpen} />
    </div>
  );
}
