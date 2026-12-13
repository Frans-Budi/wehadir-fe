import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { LeaveStatusBadge } from "@/components/shared/badges";
import { DateBadge } from "@/components/shared/date-badge";
import { getMyLeaveDetailHref } from "@/features/leaves/lib/detail-href";
import {
  getLeaveDurationLabel,
  getLeavePeriodLabel,
  getLeaveTypeLabel,
} from "@/features/leaves/lib/labels";
import type { LeaveRequest } from "@/types/models";

export function EmployeeLeaveCard({
  leave,
  from,
}: {
  leave: LeaveRequest;
  from?: string;
}) {
  return (
    <Card className="gap-0 p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <DateBadge date={leave.startDate} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold">{getLeaveTypeLabel(leave.type)}</p>
            <LeaveStatusBadge status={leave.status} />
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {getLeavePeriodLabel(leave)} · {getLeaveDurationLabel(leave)}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{leave.reason}</p>
        </div>

        <Link
          href={getMyLeaveDetailHref(leave.id, from)}
          className="shrink-0 self-center text-sm font-medium text-primary hover:underline"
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
    </Card>
  );
}
