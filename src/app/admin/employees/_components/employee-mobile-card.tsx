import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { EmployeeStatusBadge } from "@/components/shared/badges"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getEmployeeDetailHref } from "@/features/employees/lib/detail-href"
import { getInitials } from "@/lib/utils"
import type { Employee } from "@/types/models"

export function EmployeeMobileCard({
  employee,
  from,
}: {
  employee: Employee
  from: string
}) {
  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-10 shrink-0">
        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
          {getInitials(employee.fullName)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{employee.fullName}</p>
        <p className="truncate text-xs text-muted-foreground">{employee.email}</p>
        <div className="mt-1.5">
          <EmployeeStatusBadge status={employee.status} />
        </div>
      </div>

      <Button asChild variant="outline" size="sm" className="shrink-0">
        <Link href={getEmployeeDetailHref(employee.id, from)}>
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
