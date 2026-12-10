import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getAttendanceDetailHref } from "@/features/attendance/lib/detail-href"
import { formatJakartaTime } from "@/lib/date"
import { getInitials } from "@/lib/utils"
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
            {formatJakartaTime(record.checkInAt)}
          </span>
          {" · "}Keluar{" "}
          <span className="font-mono text-foreground">
            {record.checkOutAt ? formatJakartaTime(record.checkOutAt) : "—"}
          </span>
        </p>
      </div>

      <Link
        href={getAttendanceDetailHref(record.id, from)}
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
    </div>
  )
}
