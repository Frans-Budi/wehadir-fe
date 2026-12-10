"use client";

import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { CorrectionStatusBadge } from "@/components/shared/badges"
import { ErrorState } from "@/components/shared/error-state"
import { useMyCorrections } from "@/features/attendance/hooks/use-attendance"
import { getErrorMessage } from "@/lib/api-error"
import { formatJakartaDateTime, formatWorkDate } from "@/lib/date"
import type { AttendanceCorrection } from "@/types/models"

const TYPE_LABELS: Record<AttendanceCorrection["type"], string> = {
  clock_in: "Lupa Clock In",
  clock_out: "Lupa Clock Out",
}

/** Recent "lupa absen" submissions, capped to keep the page focused. */
export function CorrectionList({ visibleCount = 4 }: { visibleCount?: number }) {
  const query = useMyCorrections()
  const items = query.data?.items ?? []
  const visible = items.slice(0, visibleCount)

  return (
    <section className="space-y-3" aria-label="Riwayat pengajuan lupa absen">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">
          Pengajuan Lupa Absen
        </h2>
        <p className="text-sm text-muted-foreground">
          Koreksi jam masuk atau jam pulang yang kamu ajukan ke HR.
        </p>
      </div>

      {query.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} className="h-[92px] rounded-2xl" />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          title="Riwayat pengajuan tidak dapat dimuat"
          description={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-card/60 px-4 py-6 text-center text-sm text-muted-foreground">
          Belum ada pengajuan. Semoga ke depannya absensimu selalu lengkap.
        </p>
      ) : (
        <div className="space-y-3">
          {visible.map((correction) => (
            <CorrectionCard key={correction.id} correction={correction} />
          ))}
        </div>
      )}
    </section>
  )
}

function CorrectionCard({ correction }: { correction: AttendanceCorrection }) {
  return (
    <Card className="gap-0 p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium">{TYPE_LABELS[correction.type]}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {formatWorkDate(correction.workDate)} · pukul {correction.time} WIB
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {correction.reason}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Diajukan {formatJakartaDateTime(correction.createdAt)}
          </p>
        </div>
        <CorrectionStatusBadge status={correction.status} className="shrink-0" />
      </div>
    </Card>
  )
}
