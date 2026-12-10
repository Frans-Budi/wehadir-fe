import type { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import type { DataTableFeatures } from "@/components/shared/data-table-features"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getAttendanceDetailHref } from "@/features/attendance/lib/detail-href"
import { formatJakartaTime } from "@/lib/date"
import { getInitials } from "@/lib/utils"
import type { AttendanceRecord } from "@/types/models"

export function createAttendanceColumns({
  from,
}: {
  from: string
}): ColumnDef<DataTableFeatures, AttendanceRecord>[] {
  return [
    {
      accessorKey: "employeeName",
      header: "Karyawan",
      cell: ({ row }) => {
        const record = row.original
        return (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {getInitials(record.employeeName)}
              </AvatarFallback>
            </Avatar>
            <p className="truncate font-medium">{record.employeeName}</p>
          </div>
        )
      },
    },
    {
      accessorKey: "checkInAt",
      header: "Masuk",
      cell: ({ row }) => (
        <span className="font-mono text-sm whitespace-nowrap text-tabular">
          {formatJakartaTime(row.original.checkInAt)}
          <span className="ml-1 text-xs text-muted-foreground">WIB</span>
        </span>
      ),
    },
    {
      accessorKey: "checkOutAt",
      header: "Keluar",
      cell: ({ row }) => {
        const checkout = row.original.checkOutAt
        return checkout ? (
          <span className="font-mono text-sm whitespace-nowrap text-tabular">
            {formatJakartaTime(checkout)}
            <span className="ml-1 text-xs text-muted-foreground">WIB</span>
          </span>
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        )
      },
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Aksi</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Link
            href={getAttendanceDetailHref(row.original.id, from)}
            className="text-sm font-medium text-primary hover:underline"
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
      ),
    },
  ]
}
