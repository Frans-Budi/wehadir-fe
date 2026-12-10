"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  CalendarCheckIcon,
  CheckmarkCircle02Icon,
  PencilEdit01Icon,
} from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { useAttendanceList } from "@/features/attendance/hooks/use-attendance";
import { getErrorMessage } from "@/lib/api-error";
import { formatJakartaTime, formatWorkDateShort } from "@/lib/date";
import { cn } from "@/lib/utils";

const MAX_ITEMS = 5;

export function RecentActivityCard() {
  const query = useAttendanceList({ page: 1 });
  const items = (query.data?.items ?? []).slice(0, MAX_ITEMS);

  return (
    <Card className="gap-0 overflow-hidden p-0 shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
        <h2 className="font-semibold tracking-tight">Aktivitas Absensi Terbaru</h2>
        <Link
          href="/admin/attendance"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Lihat semua
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={15}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </Link>
      </div>

      {query.isPending && !query.data ? (
        <ul className="divide-y">
          {Array.from({ length: MAX_ITEMS }).map((_, index) => (
            <li key={index} className="flex items-center gap-3 px-5 py-4">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-44" />
              </div>
              <Skeleton className="h-4 w-10 shrink-0" />
            </li>
          ))}
        </ul>
      ) : query.isError ? (
        <ErrorState
          title="Aktivitas tidak dapat dimuat"
          description={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          className="border-0 bg-transparent"
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={CalendarCheckIcon}
          title="Belum ada aktivitas absensi"
          description="Aktivitas muncul setelah karyawan mengirim check-in atau HR menambahkan input manual."
          className="border-0 bg-transparent"
        />
      ) : (
        <ul className="divide-y">
          {items.map((record) => {
            const isManual = record.source === "manual";

            return (
              <li
                key={record.id}
                className="flex items-center gap-3 px-5 py-3.5"
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full",
                    isManual
                      ? "bg-primary/10 text-primary"
                      : "bg-success/10 text-success",
                  )}
                  aria-hidden="true"
                >
                  <HugeiconsIcon
                    icon={isManual ? PencilEdit01Icon : CheckmarkCircle02Icon}
                    size={18}
                    strokeWidth={2}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{record.employeeName}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {isManual ? "Input manual" : "Check-in"} ·{" "}
                    {formatWorkDateShort(record.workDate)}
                  </p>
                </div>
                <p className="shrink-0 font-semibold text-tabular">
                  {formatJakartaTime(record.checkInAt)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
