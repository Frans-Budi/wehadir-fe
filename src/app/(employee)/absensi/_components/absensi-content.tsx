"use client";

import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Clock01Icon } from "@hugeicons/core-free-icons"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/shared/page-header"
import { ErrorState } from "@/components/shared/error-state"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { useTodayAttendance } from "@/features/attendance/hooks/use-attendance"
import { getErrorMessage } from "@/lib/api-error"
import { getJakartaDateString } from "@/lib/date"
import { AttendanceReceipt } from "./attendance-receipt"
import { ClockSheet, type ClockSheetType } from "./clock-sheet"
import { CorrectionList } from "./correction-list"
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
        description="Catat jam masuk dan jam pulang dengan bukti foto. Waktu dicatat server dalam zona Asia/Jakarta (WIB)."
        actions={
          user?.employeeCode ? (
            <Badge variant="outline" className="gap-1.5 bg-card">
              <HugeiconsIcon icon={Clock01Icon} size={14} strokeWidth={1.8} />
              {user.employeeCode}
            </Badge>
          ) : undefined
        }
      />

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

      {record && <AttendanceReceipt record={record} />}

      <CorrectionList />

      <ClockSheet
        type={clockSheetType}
        open={clockSheetOpen}
        onOpenChange={setClockSheetOpen}
      />
      <LupaAbsenSheet open={lupaAbsenOpen} onOpenChange={setLupaAbsenOpen} />
    </div>
  )
}
