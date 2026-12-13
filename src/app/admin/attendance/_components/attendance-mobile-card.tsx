import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getAttendanceDetailHref } from "@/features/attendance/lib/detail-href"
import type { AttendanceRow } from "@/features/attendance/lib/daily-rows"
import { getInitials } from "@/lib/utils"

export function AttendanceMobileCard({
  record,
  from,
}: {
  record: AttendanceRow
  from: string
}) {
  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-10 shrink-0">
        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
          {getInitials(record.employeeName)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{record.employeeName}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Masuk{" "}
          <span className="font-mono text-foreground">
            {record.checkIn?.label ?? "—"}
          </span>
          {" · "}Keluar{" "}
          <span className="font-mono text-foreground">
            {record.checkOut?.label ?? "—"}
          </span>
          {(record.checkIn?.corrected || record.checkOut?.corrected) && (
            <span className="ml-1 text-primary">(koreksi disetujui)</span>
          )}
        </p>
      </div>

      {record.detailId && (
        <Link
          href={getAttendanceDetailHref(record.detailId, from)}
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
        </Link>
      )}
    </div>
  )
}
