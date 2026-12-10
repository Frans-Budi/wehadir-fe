"use client";

import { HugeiconsIcon } from "@hugeicons/react"
import {
  AlarmClockIcon,
  InformationCircleIcon,
  Login03Icon,
  Logout03Icon,
} from "@hugeicons/core-free-icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { useNow } from "@/hooks/use-clock"
import {
  formatJakartaTime,
  getJakartaClockSeconds,
  getJakartaClockTime,
  getJakartaDateLabel,
  getJakartaGreeting,
  getJakartaWeekdayLabel,
} from "@/lib/date"
import type { AttendanceRecord } from "@/types/models"

type ClockPhase = "not_in" | "waiting_out" | "complete"

function getStatusChip(phase: ClockPhase) {
  if (phase === "not_in") {
    return (
      <Badge
        variant="outline"
        className="border-transparent bg-warning/15 text-warning-foreground dark:text-warning"
      >
        Belum clock in
      </Badge>
    )
  }

  if (phase === "waiting_out") {
    return (
      <Badge variant="outline" className="border-transparent bg-primary/10 text-primary">
        Menunggu clock out
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className="border-transparent bg-success/10 text-success">
      Absensi lengkap
    </Badge>
  )
}

export function TodayClockCard({
  record,
  isPending,
  onClockIn,
  onClockOut,
  onLupaAbsen,
}: {
  record: AttendanceRecord | null
  isPending?: boolean
  onClockIn: () => void
  onClockOut: () => void
  onLupaAbsen: () => void
}) {
  const now = useNow()
  const { user } = useAuth()
  const firstName = user?.name.split(" ")[0] ?? "Karyawan"

  if (isPending) {
    return <Skeleton className="h-[340px] w-full rounded-2xl" />
  }

  const hasCheckedIn = Boolean(record?.checkInAt)
  const hasCheckedOut = Boolean(record?.checkOutAt)
  const phase: ClockPhase = hasCheckedOut
    ? "complete"
    : hasCheckedIn
      ? "waiting_out"
      : "not_in"

  const statusLine = !hasCheckedIn || !record || !record.checkInAt
    ? "Belum ada catatan absensi hari ini."
    : record.checkOutAt
      ? `Clock out pukul ${formatJakartaTime(record.checkOutAt)} WIB. Absensi hari ini sudah lengkap.`
      : `Clock in pukul ${formatJakartaTime(record.checkInAt)} WIB — jangan lupa clock out nanti ya.`

  const isComplete = phase === "complete"

  return (
    <Card className="gap-0 overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">
            {getJakartaGreeting(now ?? undefined)}, {firstName}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-lg font-semibold tracking-tight">
            <HugeiconsIcon
              icon={AlarmClockIcon}
              size={20}
              strokeWidth={1.8}
              className="text-primary"
            />
            {now ? (
              <>
                {getJakartaWeekdayLabel(now)},
                <span className="text-muted-foreground">
                  {getJakartaDateLabel(now)}
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </p>
        </div>
        {getStatusChip(phase)}
      </div>

      <div className="mt-5 flex flex-col items-center rounded-2xl bg-card/80 px-4 py-6 ring-1 ring-foreground/5">
        <p
          className="font-mono text-5xl font-semibold tracking-tight text-tabular sm:text-6xl"
          aria-live="polite"
        >
          {now ? getJakartaClockTime(now) : "--:--"}
          <span className="text-2xl font-medium text-muted-foreground">
            :{now ? getJakartaClockSeconds(now) : "--"}
          </span>
          <span className="ml-1 align-baseline font-sans text-sm font-medium text-muted-foreground">
            WIB
          </span>
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Waktu server · Asia/Jakarta
        </p>
        <p className="mt-3 max-w-sm text-center text-sm leading-relaxed text-muted-foreground">
          {statusLine}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {isComplete ? (
          <Button
            size="lg"
            variant="outline"
            disabled
            className="w-full sm:w-auto"
          >
            <HugeiconsIcon
              icon={Logout03Icon}
              strokeWidth={1.8}
              data-icon="inline-start"
            />
            Absensi hari ini lengkap
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={hasCheckedIn ? onClockOut : onClockIn}
            className="w-full sm:w-auto"
          >
            <HugeiconsIcon
              icon={hasCheckedIn ? Logout03Icon : Login03Icon}
              strokeWidth={1.8}
              data-icon="inline-start"
            />
            {hasCheckedIn ? "Clock Out" : "Clock In"}
          </Button>
        )}

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
            <HugeiconsIcon
              icon={InformationCircleIcon}
              size={16}
              strokeWidth={1.8}
              className="mt-0.5 shrink-0"
            />
            Kamu lupa absen?
          </p>
          <Button
            variant="link"
            size="sm"
            onClick={onLupaAbsen}
            className="h-auto shrink-0 p-0 font-semibold text-primary"
          >
            Lupa Absen
          </Button>
        </div>
      </div>
    </Card>
  )
}
