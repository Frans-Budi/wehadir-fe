import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { DataTableFeatures } from "@/components/shared/data-table-features";
import { EmployeeStatusBadge } from "@/components/shared/badges";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getEmployeeDetailHref } from "@/features/employees/lib/detail-href";
import { getInitials } from "@/lib/utils";
import type { Employee } from "@/types/models";

export function createEmployeeColumns({
  from,
}: {
  from: string;
}): ColumnDef<DataTableFeatures, Employee>[] {
  return [
    {
      accessorKey: "fullName",
      header: "Karyawan",
      cell: ({ row }) => {
        const employee = row.original;
        return (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {getInitials(employee.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium">{employee.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">{employee.email}</p>
            </div>
          </div>
        );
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
          <Link
            href={getEmployeeDetailHref(row.original.id, from)}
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
  ];
}
