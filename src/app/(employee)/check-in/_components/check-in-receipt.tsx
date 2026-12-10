import { HugeiconsIcon } from "@hugeicons/react"
import { Clock01Icon, InformationCircleIcon } from "@hugeicons/core-free-icons"
import { Card } from "@/components/ui/card"
import { RecordedBadge } from "@/components/shared/badges"
import {
  formatJakartaTimeWithSeconds,
  formatWorkDate,
} from "@/lib/date"
import type { AttendanceRecord } from "@/types/models"
import { AttendancePhoto } from "@/components/shared/attendance-photo"

export function CheckInReceipt({ record }: { record: AttendanceRecord }) {
  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-sm">
      <div className="grid sm:grid-cols-[240px_1fr]">
        <AttendancePhoto
          src={record.photoUrl}
          alt={`Foto check-in ${record.employeeName} pada ${formatWorkDate(record.workDate)}`}
          className="aspect-[4/3] w-full sm:aspect-auto sm:h-full"
        />

        <div className="flex flex-col justify-center p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <RecordedBadge />
            <span className="font-mono text-xs text-muted-foreground">
              {record.employeeCode}
            </span>
          </div>

          <h2 className="mt-3 text-lg font-semibold tracking-tight">
            Check-in tercatat
          </h2>
          <p className="text-sm text-muted-foreground">
            {formatWorkDate(record.workDate)}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Waktu server</p>
              <p className="mt-1 flex items-center gap-1.5 font-mono text-xl font-medium text-tabular">
                <HugeiconsIcon
                  icon={Clock01Icon}
                  size={18}
                  strokeWidth={1.8}
                  className="text-primary"
                />
                {formatJakartaTimeWithSeconds(record.checkInAt)}
                <span className="text-xs font-normal text-muted-foreground">
                  WIB
                </span>
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">ID catatan</p>
              <p className="mt-1 truncate font-mono text-xs" title={record.id}>
                {record.id}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
            <HugeiconsIcon
              icon={InformationCircleIcon}
              size={16}
              strokeWidth={1.8}
              className="mt-0.5 shrink-0"
            />
            <p>
              Waktu dicatat oleh server dalam zona Asia/Jakarta. Check-in
              berikutnya tersedia pada hari kerja selanjutnya.
            </p>
          </div>
        </div>
      </div>
    </Card>
  )
}
