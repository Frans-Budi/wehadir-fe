"use client";

import { Card } from "@/components/ui/card";
import { LeaveStatusBadge } from "@/components/shared/badges";
import { DateBadge } from "@/components/shared/date-badge";
import {
  getLeaveDurationLabel,
  getLeavePeriodLabel,
  getLeaveTypeLabel,
} from "@/features/leaves/lib/labels";
import type { LeaveRequest } from "@/types/models";

export function EmployeeLeaveCard({ leave }: { leave: LeaveRequest }) {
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
      </div>
    </Card>
  );
}
