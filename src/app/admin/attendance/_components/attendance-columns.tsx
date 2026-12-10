import type { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import type { DataTableFeatures } from "@/components/shared/data-table-features"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AttendancePhoto } from "@/components/shared/attendance-photo"
import { getAttendanceDetailHref } from "@/features/attendance/lib/detail-href"
import {
  formatJakartaTime,
  formatWorkDateShort,
} from "@/lib/date"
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
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 truncate font-medium">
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
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "workDate",
      header: "Tanggal kerja",
      cell: ({ row }) => (
        <span className="text-sm whitespace-nowrap">
          {formatWorkDateShort(row.original.workDate)}
        </span>
      ),
    },
    {
      accessorKey: "checkInAt",
      header: "Check-in",
      cell: ({ row }) => (
        <span className="font-mono text-sm whitespace-nowrap text-tabular">
          {formatJakartaTime(row.original.checkInAt)}
          <span className="ml-1 text-xs text-muted-foreground">WIB</span>
        </span>
      ),
    },
    {
      id: "photo",
      header: "Foto",
      cell: ({ row }) => (
        <AttendancePhoto
          src={row.original.photoUrl}
          alt={`Foto check-in ${row.original.employeeName} pada ${formatWorkDateShort(row.original.workDate)}`}
          className="size-11 rounded-lg border"
        />
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Aksi</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button asChild variant="outline" size="sm">
            <Link
              href={getAttendanceDetailHref(row.original.id, from)}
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
      ),
    },
  ]
}
