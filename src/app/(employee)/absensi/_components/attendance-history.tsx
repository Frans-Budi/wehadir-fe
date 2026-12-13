"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CorrectionStatusBadge } from "@/components/shared/badges";
import { DateBadge } from "@/components/shared/date-badge";
import { ErrorState } from "@/components/shared/error-state";
import {
  useMyAttendanceHistory,
  useMyCorrections,
} from "@/features/attendance/hooks/use-attendance";
import { getMyAttendanceDetailHref } from "@/features/attendance/lib/detail-href";
import { getErrorMessage } from "@/lib/api-error";
import { formatJakartaTime, addCalendarDays, getJakartaDateString } from "@/lib/date";
import type {
  AttendanceCorrection,
  AttendanceCorrectionType,
  AttendanceRecord,
} from "@/types/models";

const PAGE_SIZE = 5;
/** Calendar days shown, including weekends — corrections may target any date. */
const HISTORY_DAYS = 15;

type CorrectionPair = Partial<Record<AttendanceCorrectionType, AttendanceCorrection>>;

interface HistoryEntry {
  date: string;
  record: AttendanceRecord | null;
  corrections: CorrectionPair;
}

function buildEntries(
  records: AttendanceRecord[],
  corrections: AttendanceCorrection[],
  workdays: string[],
): HistoryEntry[] {
  const recordsByDate = new Map(records.map((record) => [record.workDate, record]));
  const correctionsByDate = new Map<string, CorrectionPair>();

  for (const correction of corrections) {
    const pair = correctionsByDate.get(correction.workDate) ?? {};
    if (!pair[correction.type]) pair[correction.type] = correction;
    correctionsByDate.set(correction.workDate, pair);
  }

  return workdays.map((date) => ({
    date,
    record: recordsByDate.get(date) ?? null,
    corrections: correctionsByDate.get(date) ?? {},
  }));
}

export function AttendanceHistory() {
  const historyQuery = useMyAttendanceHistory();
  const correctionsQuery = useMyCorrections();
  const [page, setPage] = useState(1);

  const workdays = useMemo(
    () => [
      getJakartaDateString(),
      ...Array.from({ length: HISTORY_DAYS }, (_, index) =>
        addCalendarDays(getJakartaDateString(), -(index + 1)),
      ),
    ],
    [],
  );

  const entries = useMemo(
    () =>
      buildEntries(historyQuery.data?.items ?? [], correctionsQuery.data?.items ?? [], workdays),
    [historyQuery.data, correctionsQuery.data, workdays],
  );

  const isLoading = historyQuery.isPending || correctionsQuery.isPending;
  const isError = historyQuery.isError || correctionsQuery.isError;
  const error = historyQuery.error ?? correctionsQuery.error;
  const today = getJakartaDateString();

  const totalPages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = entries.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <section className="space-y-3" aria-label="Riwayat absensi">
      <h2 className="text-lg font-semibold tracking-tight">Riwayat Absen</h2>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: PAGE_SIZE }).map((_, index) => (
            <Skeleton key={index} className="h-17 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Riwayat absensi tidak dapat dimuat"
          description={getErrorMessage(error)}
          onRetry={() => {
            void historyQuery.refetch();
            void correctionsQuery.refetch();
          }}
        />
      ) : (
        <>
          <div className="space-y-3">
            {visible.map((entry) => (
              <HistoryCard key={entry.date} entry={entry} isToday={entry.date === today} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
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
                onClick={() => setPage(currentPage + 1)}
              >
                Berikutnya
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={1.8} data-icon="inline-end" />
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function HistoryCard({ entry, isToday }: { entry: HistoryEntry; isToday: boolean }) {
  const { record, corrections } = entry;

  return (
    <Card className="gap-0 p-3 shadow-sm">
      <div className="flex items-center gap-3">
        <DateBadge date={entry.date} tone={isToday ? "primary" : "muted"} />

        <div className="flex min-w-0 items-center gap-5 sm:gap-6 ms-1">
          <ClockCell
            label="Masuk"
            time={record?.checkInAt ? formatJakartaTime(record.checkInAt) : null}
            correction={corrections.clock_in}
          />
          <ClockCell
            label="Keluar"
            time={record?.checkOutAt ? formatJakartaTime(record.checkOutAt) : null}
            correction={corrections.clock_out}
          />
        </div>

        {record && (
          <Link
            href={getMyAttendanceDetailHref(record.id)}
            className="ml-auto shrink-0 text-sm font-medium text-primary hover:underline"
          >
            Detail
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={14}
              strokeWidth={1.8}
              className="ml-0.5 inline-block align-[-2px]"
              aria-hidden="true"
            />
          </Link>
        )}
      </div>
    </Card>
  );
}

function ClockCell({
  label,
  time,
  correction,
}: {
  label: string;
  time: string | null;
  correction?: AttendanceCorrection;
}) {
  return (
    <div className="min-w-0" title={correction?.reason ?? undefined}>
      <p className="text-[11px] text-muted-foreground">{label}</p>

      {time ? (
        <p className="mt-0.5 truncate font-mono text-sm text-tabular">{time}</p>
      ) : correction ? (
        <p className="mt-0.5 truncate font-mono text-sm text-tabular">
          {correction.time}
        </p>
      ) : (
        <p className="mt-0.5 font-mono text-sm text-muted-foreground">-</p>
      )}

      {correction && (
        <div className="mt-1 flex items-center gap-1.5">
          <CorrectionStatusBadge status={correction.status} />
          {time && (
            <span className="truncate font-mono text-[11px] text-muted-foreground text-tabular">
              koreksi {correction.time}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
