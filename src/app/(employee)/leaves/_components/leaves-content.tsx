"use client";

import type { Route } from "next";
import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CalendarOffIcon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLeaves } from "@/features/leaves/hooks/use-leaves";
import { getErrorMessage } from "@/lib/api-error";
import { EmployeeLeaveCard } from "./employee-leave-card";
import { LeaveRequestSheet } from "./leave-request-sheet";

const EMPTY_COPY = {
  icon: CalendarOffIcon,
  title: "Belum ada pengajuan cuti & izin",
  description: "Ajukan cuti, izin, atau sakit lewat tombol di atas.",
};

export function LeavesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const from = searchParams.toString()
    ? `${pathname}?${searchParams.toString()}`
    : pathname;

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

  const query = useLeaves({ status: "all", page: pageParam });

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

      {query.isPending && !query.data ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-29 rounded-2xl" />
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
          icon={EMPTY_COPY.icon}
          title={EMPTY_COPY.title}
          description={EMPTY_COPY.description}
        />
      ) : (
        <>
          <div className="space-y-3">
            {query.data.items.map((leave) => (
              <EmployeeLeaveCard key={leave.id} leave={leave} from={from} />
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
