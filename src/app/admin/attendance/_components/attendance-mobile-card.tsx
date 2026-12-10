import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { AttendancePhoto } from "@/components/shared/attendance-photo"
import { getAttendanceDetailHref } from "@/features/attendance/lib/detail-href"
import { formatJakartaTime, formatWorkDateShort } from "@/lib/date"
import type { AttendanceRecord } from "@/types/models"

export function AttendanceMobileCard({
  record,
  from,
}: {
  record: AttendanceRecord
  from: string
}) {
  return (
    <div className="flex items-center gap-3">
      <AttendancePhoto
        src={record.photoUrl}
        alt={`Foto check-in ${record.employeeName} pada ${formatWorkDateShort(record.workDate)}`}
        className="size-14 shrink-0 rounded-xl border"
      />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{record.employeeName}</p>
        <p className="truncate font-mono text-xs text-muted-foreground">
          {record.employeeCode}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {formatWorkDateShort(record.workDate)} ·{" "}
          <span className="font-mono text-foreground">
            {formatJakartaTime(record.checkInAt)} WIB
          </span>
        </p>
      </div>

      <Button asChild variant="outline" size="sm" className="shrink-0">
        <Link
          href={getAttendanceDetailHref(record.id, from)}
        >
          Detail
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={1.8}
            data-icon="inline-end"
          />
        </Link>
      </Button>
    </div>
  )
}
