import { HugeiconsIcon } from "@hugeicons/react";
import {
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  LockKeyIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AttendanceCorrectionStatus, EmployeeStatus, LeaveStatus } from "@/types/models";

export function EmployeeStatusBadge({
  status,
  className,
}: {
  status: EmployeeStatus;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent",
        status === "active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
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
  );
}

export function RecordedBadge({ className }: { className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("border-transparent bg-success/10 text-success", className)}
    >
      <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} data-icon="inline-start" />
      Tercatat
    </Badge>
  );
}

export function ReadOnlyBadge({ className }: { className?: string }) {
  return (
    <Badge variant="outline" className={cn("bg-card", className)}>
      <HugeiconsIcon icon={LockKeyIcon} strokeWidth={2} data-icon="inline-start" />
      Hanya baca
    </Badge>
  );
}

const leaveStatusConfig = {
  pending: {
    label: "Menunggu",
    icon: Clock01Icon,
    className: "bg-warning/15 text-warning-foreground dark:text-warning",
  },
  approved: {
    label: "Disetujui",
    icon: CheckmarkCircle02Icon,
    className: "bg-success/10 text-success",
  },
  rejected: {
    label: "Ditolak",
    icon: CancelCircleIcon,
    className: "bg-destructive/10 text-destructive",
  },
} as const;

export function LeaveStatusBadge({
  status,
  className,
}: {
  status: LeaveStatus;
  className?: string;
}) {
  const config = leaveStatusConfig[status];

  return (
    <Badge variant="outline" className={cn("border-transparent", config.className, className)}>
      <HugeiconsIcon icon={config.icon} strokeWidth={2} data-icon="inline-start" />
      {config.label}
    </Badge>
  );
}

export function ManualAttendanceBadge({ className }: { className?: string }) {
  return (
    <Badge variant="secondary" className={cn("h-4.5 px-1.5 text-[10px]", className)}>
      Input manual
    </Badge>
  );
}

export function CorrectionStatusBadge({
  status,
  className,
}: {
  status: AttendanceCorrectionStatus;
  className?: string;
}) {
  const config = leaveStatusConfig[status];

  return (
    <Badge variant="outline" className={cn("border-transparent", config.className, className)}>
      <HugeiconsIcon icon={config.icon} strokeWidth={2} data-icon="inline-start" />
      {config.label}
    </Badge>
  );
}
