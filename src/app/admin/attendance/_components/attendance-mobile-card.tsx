import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { Badge } from "@/components/ui/badge"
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
        <p className="flex items-center gap-1.5 truncate text-sm font-medium">
          <span className="truncate">{record.employeeName}</span>
          {record.source === "manual" && (
            <Badge variant="secondary" className="h-4.5 shrink-0 px-1.5 text-[10px]">
              Manual
            </Badge>
          )}
        </p>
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
