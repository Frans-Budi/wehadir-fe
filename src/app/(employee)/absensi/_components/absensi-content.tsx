"use client";

import { useState } from "react"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { useTodayAttendance } from "@/features/attendance/hooks/use-attendance"
import { getErrorMessage } from "@/lib/api-error"
import { getJakartaDateString } from "@/lib/date"
import { AttendanceHistory } from "./attendance-history"
import { ClockSheet, type ClockSheetType } from "./clock-sheet"
import { LupaAbsenSheet } from "./lupa-absen-sheet"
import { TodayClockCard } from "./today-clock-card"

export function AbsensiContent() {
  const { user } = useAuth()
  const today = getJakartaDateString()
  const todayQuery = useTodayAttendance(today)

  const [clockSheetType, setClockSheetType] = useState<ClockSheetType>("clock_in")
  const [clockSheetOpen, setClockSheetOpen] = useState(false)
  const [lupaAbsenOpen, setLupaAbsenOpen] = useState(false)

  const record = todayQuery.data ?? null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Absensi"
        description={`Catat jam masuk dan jam pulang dengan bukti foto, ${user?.name.split(" ")[0] ?? "kawan"}. Waktu dicatat server dalam zona Asia/Jakarta (WIB).`}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        {todayQuery.isError ? (
          <ErrorState
            title="Status absensi tidak dapat dimuat"
            description={getErrorMessage(todayQuery.error)}
            onRetry={() => void todayQuery.refetch()}
          />
        ) : (
          <TodayClockCard
            record={record}
            isPending={todayQuery.isPending}
            onClockIn={() => {
              setClockSheetType("clock_in")
              setClockSheetOpen(true)
            }}
            onClockOut={() => {
              setClockSheetType("clock_out")
              setClockSheetOpen(true)
            }}
            onLupaAbsen={() => setLupaAbsenOpen(true)}
          />
        )}

        <AttendanceHistory />
      </div>

      <ClockSheet
        type={clockSheetType}
        open={clockSheetOpen}
        onOpenChange={setClockSheetOpen}
      />
      <LupaAbsenSheet open={lupaAbsenOpen} onOpenChange={setLupaAbsenOpen} />
    </div>
  )
}
