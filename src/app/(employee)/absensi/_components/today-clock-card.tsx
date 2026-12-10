"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlarmClockIcon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Login03Icon,
  Logout03Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAttendanceDayStatus } from "@/features/attendance/lib/status";
import { useNow } from "@/hooks/use-clock";
import {
  formatJakartaTime,
  getJakartaClockSeconds,
  getJakartaClockTime,
  getJakartaDateLabel,
  getJakartaWeekdayLabel,
} from "@/lib/date";
import type { AttendanceRecord } from "@/types/models";

type ClockPhase = "not_in" | "waiting_out" | "complete";

function getClockPhase(record: AttendanceRecord | null): ClockPhase {
  if (!record?.checkInAt) return "not_in";
  return record.checkOutAt ? "complete" : "waiting_out";
}

function formatWorkDuration(checkInAt: string, endMs: number): string {
  const totalSeconds = Math.max(0, Math.floor((endMs - new Date(checkInAt).getTime()) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function TodayClockCard({
  record,
  isPending,
  onClockIn,
  onClockOut,
  onLupaAbsen,
}: {
  record: AttendanceRecord | null;
  isPending?: boolean;
  onClockIn: () => void;
  onClockOut: () => void;
  onLupaAbsen: () => void;
}) {
  const now = useNow();

  if (isPending) {
    return <Skeleton className="h-96 w-full rounded-3xl" />;
  }

  const phase = getClockPhase(record);
  const hasCheckedIn = phase !== "not_in";
  const hasCheckedOut = phase === "complete";

  const workDuration =
    record?.checkInAt && now
      ? formatWorkDuration(
          record.checkInAt,
          record.checkOutAt ? new Date(record.checkOutAt).getTime() : now.getTime(),
        )
      : "0:00:00";

  return (
    <Card className="gap-0 p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-2xl bg-muted px-4 py-2 text-sm font-medium text-muted-foreground">
          {now ? getJakartaWeekdayLabel(now) : "—"}
        </span>
        <p className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <span className="truncate">{now ? getJakartaDateLabel(now) : "—"}</span>
          <HugeiconsIcon icon={Calendar03Icon} size={18} strokeWidth={1.8} className="shrink-0" />
        </p>
      </div>

      <p
        className="mt-6 text-center font-mono text-5xl font-semibold tracking-tight text-tabular sm:text-6xl"
        aria-live="polite"
      >
        {now ? getJakartaClockTime(now) : "--:--"}
        <span className="text-2xl font-medium text-muted-foreground">
          :{now ? getJakartaClockSeconds(now) : "--"}
        </span>
        <span className="ml-1.5 align-baseline font-sans text-sm font-medium text-muted-foreground">
          WIB
        </span>
      </p>

      <div className="mt-6 border-t pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Lama kerja</p>
          <p className="font-mono text-sm font-medium text-tabular">{workDuration}</p>
        </div>
      </div>

      {/* The reference's gray panel — narrates today's attendance state. */}
      <div className="mt-4 rounded-2xl bg-muted/60 px-4 py-5 text-center">
        <TodayStatusLine record={record} phase={phase} />
      </div>

      {hasCheckedOut ? (
        <Button size="lg" variant="outline" disabled className="mt-5 w-full">
          <HugeiconsIcon icon={Logout03Icon} strokeWidth={1.8} data-icon="inline-start" />
          Absensi hari ini lengkap
        </Button>
      ) : (
        <Button size="lg" onClick={hasCheckedIn ? onClockOut : onClockIn} className="mt-5 w-full">
          <HugeiconsIcon
            icon={hasCheckedIn ? Logout03Icon : Login03Icon}
            strokeWidth={1.8}
            data-icon="inline-start"
          />
          {hasCheckedIn ? "Clock Out" : "Clock In"}
        </Button>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Kamu lupa absen?</p>
        <Button
          variant="link"
          size="sm"
          onClick={onLupaAbsen}
          className="h-auto p-0 font-semibold text-brand-emerald hover:text-brand-emerald"
        >
          Lupa Absen
        </Button>
      </div>
    </Card>
  );
}

function TodayStatusLine({
  record,
  phase,
}: {
  record: AttendanceRecord | null;
  phase: ClockPhase;
}) {
  if (phase === "not_in" || !record?.checkInAt) {
    return (
      <p className="flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground">
        Belum Absen
      </p>
    );
  }

  if (phase === "waiting_out") {
    const isLate = getAttendanceDayStatus(record) === "late";

    return isLate ? (
      <p className="flex items-center justify-center gap-2 text-sm font-medium text-warning-foreground dark:text-warning">
        <HugeiconsIcon icon={AlarmClockIcon} size={16} strokeWidth={2} />
        Masuk Terlambat
      </p>
    ) : (
      <p className="flex items-center justify-center gap-2 text-sm font-medium text-success">
        <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} strokeWidth={2} />
        Masuk Tepat Waktu
      </p>
    );
  }

  return (
    <p className="flex items-center justify-center gap-2 text-sm font-medium text-success">
      <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} strokeWidth={2} />
      Keluar Pukul {formatJakartaTime(record.checkOutAt ?? "")}
    </p>
  );
}
