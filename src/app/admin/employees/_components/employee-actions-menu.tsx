"use client";

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Delete02Icon,
  Edit02Icon,
  MoreVerticalIcon,
} from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Employee } from "@/types/models"

export function EmployeeActionsMenu({
  employee,
  onEdit,
  onDeactivate,
}: {
  employee: Employee
  onEdit: (employee: Employee) => void
  onDeactivate: (employee: Employee) => void
}) {
  const isInactive = employee.status === "inactive"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Aksi untuk ${employee.fullName}`}
        >
          <HugeiconsIcon icon={MoreVerticalIcon} strokeWidth={1.8} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onSelect={() => onEdit(employee)}>
          <HugeiconsIcon icon={Edit02Icon} strokeWidth={1.8} />
          Edit data
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={isInactive}
          onSelect={() => onDeactivate(employee)}
        >
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} />
          {isInactive ? "Sudah nonaktif" : "Nonaktifkan"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
