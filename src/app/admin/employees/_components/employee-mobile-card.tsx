import Link from "next/link";
import { EmployeeStatusBadge } from "@/components/shared/badges";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getEmployeeDetailHref } from "@/features/employees/lib/detail-href";
import { getInitials } from "@/lib/utils";
import type { Employee } from "@/types/models";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

export function EmployeeMobileCard({ employee, from }: { employee: Employee; from: string }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-10 shrink-0">
        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
          {getInitials(employee.fullName)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <p className="truncate text-sm font-medium">{employee.fullName}</p>
          <EmployeeStatusBadge status={employee.status} className="h-4 px-1.5 text-[10px]" />
        </div>
        <p className="truncate text-xs text-muted-foreground">{employee.email}</p>
      </div>

      <Link
        href={getEmployeeDetailHref(employee.id, from)}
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
  );
}
