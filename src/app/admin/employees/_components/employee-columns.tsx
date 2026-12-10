import type { ColumnDef } from "@tanstack/react-table"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import type { DataTableFeatures } from "@/components/shared/data-table-features"
import { EmployeeStatusBadge } from "@/components/shared/badges"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getEmployeeDetailHref } from "@/features/employees/lib/detail-href"
import { getInitials } from "@/lib/utils"
import type { Employee } from "@/types/models"

export function createEmployeeColumns({
  from,
}: {
  from: string
}): ColumnDef<DataTableFeatures, Employee>[] {
  return [
    {
      accessorKey: "fullName",
      header: "Karyawan",
      cell: ({ row }) => {
        const employee = row.original
        return (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {getInitials(employee.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium">{employee.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {employee.email}
              </p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <EmployeeStatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Aksi</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button asChild variant="outline" size="sm">
            <Link href={getEmployeeDetailHref(row.original.id, from)}>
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
