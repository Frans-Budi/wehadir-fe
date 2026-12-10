import { HugeiconsIcon } from "@hugeicons/react"
import { CancelCircleIcon, CheckmarkCircle02Icon, LockKeyIcon } from "@hugeicons/core-free-icons"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { EmployeeStatus } from "@/types/models"

export function EmployeeStatusBadge({
  status,
  className,
}: {
  status: EmployeeStatus
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent",
        status === "active"
          ? "bg-success/10 text-success"
          : "bg-muted text-muted-foreground",
        className,
      )}
    >
      <HugeiconsIcon
        icon={status === "active" ? CheckmarkCircle02Icon : CancelCircleIcon}
        strokeWidth={2}
        data-icon="inline-start"
      />
      {status === "active" ? "Aktif" : "Nonaktif"}
    </Badge>
  )
}

export function RecordedBadge({ className }: { className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("border-transparent bg-success/10 text-success", className)}
    >
      <HugeiconsIcon
        icon={CheckmarkCircle02Icon}
        strokeWidth={2}
        data-icon="inline-start"
      />
      Tercatat
    </Badge>
  )
}

export function ReadOnlyBadge({ className }: { className?: string }) {
  return (
    <Badge variant="outline" className={cn("bg-card", className)}>
      <HugeiconsIcon
        icon={LockKeyIcon}
        strokeWidth={2}
        data-icon="inline-start"
      />
      Hanya baca
    </Badge>
  )
}
