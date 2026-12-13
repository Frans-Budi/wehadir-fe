"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { CalendarCheckIcon, Login03Icon, Logout03Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { useAttendanceList } from "@/features/attendance/hooks/use-attendance";
import { getErrorMessage } from "@/lib/api-error";
import type { AttendanceRecord } from "@/types/models";
import { formatJakartaTime, formatWorkDateShort } from "@/lib/date";
import { cn } from "@/lib/utils";

const MAX_ITEMS = 5;

type AttendanceActivity = {
  key: string;
  employeeName: string;
  workDate: string;
  kind: "check_in" | "check_out";
  at: string;
};

function buildActivities(records: AttendanceRecord[]): AttendanceActivity[] {
  const events: AttendanceActivity[] = [];

  for (const record of records) {
    events.push({
      key: `${record.id}:check-in`,
      employeeName: record.employeeName,
      workDate: record.workDate,
      kind: "check_in",
      at: record.checkInAt,
    });

    if (record.checkOutAt) {
      events.push({
        key: `${record.id}:check-out`,
        employeeName: record.employeeName,
        workDate: record.workDate,
        kind: "check_out",
        at: record.checkOutAt,
      });
    }
  }

  return events.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

export function RecentActivityCard({ className }: { className?: string }) {
  const query = useAttendanceList({ page: 1 });
  const items = buildActivities(query.data?.items ?? []).slice(0, MAX_ITEMS);

  return (
    <Card className={cn("gap-0 overflow-hidden p-0 shadow-sm", className)}>
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5 sm:py-4">
        <h2 className="font-semibold tracking-tight text-[15px] sm:text-lg">
          Aktivitas Absensi Terbaru
        </h2>
        <Link
          href="/admin/attendance"
          className="shrink-0 text-xs font-semibold text-brand-emerald hover:underline sm:text-sm"
        >
          Lihat Semua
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
          description="Aktivitas muncul setelah karyawan mengirim check-in atau check-out."
          className="border-0 bg-transparent"
        />
      ) : (
        <ul className="divide-y">
          {items.map((activity) => {
            const isCheckOut = activity.kind === "check_out";

            return (
              <li key={activity.key} className="flex items-center gap-3 px-5 py-3.5">
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full",
                    isCheckOut ? "bg-primary/10 text-primary" : "bg-success/10 text-success",
                  )}
                  aria-hidden="true"
                >
                  <HugeiconsIcon
                    icon={isCheckOut ? Logout03Icon : Login03Icon}
                    size={18}
                    strokeWidth={2}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{activity.employeeName}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {isCheckOut ? "Check-out" : "Check-in"} ·{" "}
                    {formatWorkDateShort(activity.workDate)}
                  </p>
                </div>
                <p className="shrink-0 font-semibold text-tabular">
                  {formatJakartaTime(activity.at)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
