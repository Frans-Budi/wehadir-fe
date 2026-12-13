import type { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons"
import type { DataTableFeatures } from "@/components/shared/data-table-features"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getAttendanceDetailHref } from "@/features/attendance/lib/detail-href"
import type { AttendanceRow } from "@/features/attendance/lib/daily-rows"
import { cn, getInitials } from "@/lib/utils"

export function createAttendanceColumns({
  from,
}: {
  from: string
}): ColumnDef<DataTableFeatures, AttendanceRow>[] {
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
      accessorKey: "checkIn",
      header: "Masuk",
      cell: ({ row }) => <ClockCell cell={row.original.checkIn} />,
    },
    {
      accessorKey: "checkOut",
      header: "Keluar",
      cell: ({ row }) => <ClockCell cell={row.original.checkOut} />,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Aksi</span>,
      cell: ({ row }) => {
        const detailId = row.original.detailId

        return (
          <div className="flex justify-end">
            {detailId ? (
              <Link
                href={getAttendanceDetailHref(detailId, from)}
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
            ) : (
              <span className="text-sm text-muted-foreground">—</span>
            )}
          </div>
        )
      },
    },
  ]
}

function ClockCell({ cell }: { cell: AttendanceRow["checkIn"] }) {
  if (!cell) {
    return <span className="text-sm text-muted-foreground">—</span>
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap"
      title={cell.reason}
    >
      <span className="font-mono text-sm text-tabular">
        {cell.label}
        <span className="ml-1 text-xs text-muted-foreground">WIB</span>
      </span>
      {cell.corrected && (
        <Badge
          variant="outline"
          className="border-transparent bg-primary/10 text-primary"
        >
          <HugeiconsIcon
            icon={PencilEdit02Icon}
            strokeWidth={2}
            className={cn("size-3")}
          />
          Koreksi
        </Badge>
      )}
    </span>
  )
}
