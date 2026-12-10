import type { ColumnDef } from "@tanstack/react-table"
import type { DataTableFeatures } from "@/components/shared/data-table-features"
import { EmployeeStatusBadge } from "@/components/shared/badges"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { formatJakartaDateShort } from "@/lib/date"
import { getInitials } from "@/lib/utils"
import type { Employee } from "@/types/models"
import { EmployeeActionsMenu } from "./employee-actions-menu"

export function createEmployeeColumns({
  onEdit,
  onDeactivate,
}: {
  onEdit: (employee: Employee) => void
  onDeactivate: (employee: Employee) => void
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
      accessorKey: "employeeCode",
      header: "Kode",
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.employeeCode}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <EmployeeStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "updatedAt",
      header: "Diperbarui",
      cell: ({ row }) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatJakartaDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Aksi</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <EmployeeActionsMenu
            employee={row.original}
            onEdit={onEdit}
            onDeactivate={onDeactivate}
          />
        </div>
      ),
    },
  ]
}
