"use client";

import { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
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
import { getErrorMessage } from "@/lib/api-error";
import { formatJakartaTime, getJakartaDateString, getPreviousWorkdays } from "@/lib/date";
import type {
  AttendanceCorrection,
  AttendanceCorrectionType,
  AttendanceRecord,
} from "@/types/models";
import { AttendanceDetailSheet } from "./attendance-detail-sheet";

const COLLAPSED_COUNT = 5;
const HISTORY_WORKDAYS = 15;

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
  const [expanded, setExpanded] = useState(false);
  const [detailRecord, setDetailRecord] = useState<AttendanceRecord | null>(null);

  const workdays = useMemo(
    () => [getJakartaDateString(), ...getPreviousWorkdays(HISTORY_WORKDAYS)],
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

  const visible = expanded ? entries : entries.slice(0, COLLAPSED_COUNT);
  const canToggle = entries.length > COLLAPSED_COUNT;

  return (
    <section className="space-y-3" aria-label="Riwayat absensi">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Riwayat Absen</h2>
        {canToggle && !isLoading && (
          <Button
            variant="link"
            size="sm"
            onClick={() => setExpanded((value) => !value)}
            className="h-auto shrink-0 p-0 font-semibold text-brand-emerald hover:text-brand-emerald"
          >
            {expanded ? "Sembunyikan" : "Lihat Semua"}
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: COLLAPSED_COUNT }).map((_, index) => (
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
        <div className="space-y-3">
          {visible.map((entry) => (
            <HistoryCard
              key={entry.date}
              entry={entry}
              isToday={entry.date === today}
              onDetail={() => setDetailRecord(entry.record)}
            />
          ))}
        </div>
      )}

      <AttendanceDetailSheet
        record={detailRecord}
        open={Boolean(detailRecord)}
        onOpenChange={(open) => {
          if (!open) setDetailRecord(null);
        }}
      />
    </section>
  );
}

function HistoryCard({
  entry,
  isToday,
  onDetail,
}: {
  entry: HistoryEntry;
  isToday: boolean;
  onDetail: () => void;
}) {
  const { record, corrections } = entry;

  return (
    <Card className="gap-0 p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <DateBadge date={entry.date} tone={isToday ? "primary" : "muted"} />

        <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 lg:max-w-72">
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
          <button
            type="button"
            onClick={onDetail}
            className="shrink-0 text-sm font-medium text-primary hover:underline"
          >
            Detail
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={14}
              strokeWidth={1.8}
              className="ml-0.5 inline-block align-[-2px]"
              aria-hidden="true"
            />
          </button>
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
    <div className="min-w-0">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      {time ? (
        <p className="mt-0.5 truncate font-mono text-sm text-tabular">{time}</p>
      ) : correction ? (
        <div className="mt-0.5">
          <CorrectionStatusBadge status={correction.status} />
        </div>
      ) : (
        <p className="mt-0.5 font-mono text-sm text-muted-foreground">-</p>
      )}
    </div>
  );
}
