import { EmployeeStatusBadge } from "@/components/shared/badges"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { formatJakartaDateShort } from "@/lib/date"
import { getInitials } from "@/lib/utils"
import type { Employee } from "@/types/models"
import { EmployeeActionsMenu } from "./employee-actions-menu"

export function EmployeeMobileCard({
  employee,
  onEdit,
  onDeactivate,
}: {
  employee: Employee
  onEdit: (employee: Employee) => void
  onDeactivate: (employee: Employee) => void
}) {
  return (
    <div className="flex items-start gap-3">
      <Avatar className="size-9">
        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
          {getInitials(employee.fullName)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{employee.fullName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {employee.email}
            </p>
          </div>
          <EmployeeActionsMenu
            employee={employee}
            onEdit={onEdit}
            onDeactivate={onDeactivate}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <EmployeeStatusBadge status={employee.status} />
          <span className="font-mono text-xs text-muted-foreground">
            {employee.employeeCode}
          </span>
          <span className="text-xs text-muted-foreground">
            · Diperbarui {formatJakartaDateShort(employee.updatedAt)}
          </span>
        </div>
      </div>
    </div>
  )
}
