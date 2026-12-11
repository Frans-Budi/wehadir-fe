"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { LeaveStatusBadge } from "@/components/shared/badges";
import { getLeaveDetailHref } from "@/features/leaves/lib/detail-href";
import { getLeaveDurationLabel, getLeavePeriodLabel, getLeaveTypeLabel } from "@/features/leaves/lib/labels";
import { formatWorkDateShort } from "@/lib/date";
import { cn, getInitials } from "@/lib/utils";
import type { LeaveRequest } from "@/types/models";

export function LeaveCard({ leave, from }: { leave: LeaveRequest; from: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-[min(var(--radius-4xl),24px)] bg-card p-4 text-sm shadow-sm ring-1 ring-foreground/5 sm:flex-row sm:items-start sm:gap-4 sm:p-5">
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold",
          "bg-[linear-gradient(145deg,#19335a_0%,#0e6b50_100%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]",
        )}
        aria-hidden="true"
      >
        {getInitials(leave.employeeName)}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-base font-semibold">{leave.employeeName}</p>
          <LeaveStatusBadge status={leave.status} />
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {getLeaveTypeLabel(leave.type)} · {getLeaveDurationLabel(leave)}
        </p>
        {leave.durationType === "hour" ? (
          <p className="mt-0.5 text-sm">{getLeavePeriodLabel(leave)}</p>
        ) : (
          <p className="mt-0.5 flex items-center gap-1.5 text-sm">
            {formatWorkDateShort(leave.startDate)}
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={14}
              strokeWidth={1.8}
              className="text-muted-foreground"
              aria-hidden="true"
            />
            {formatWorkDateShort(leave.endDate)}
          </p>
        )}
        <p className="mt-1.5 text-sm text-muted-foreground">{leave.reason}</p>
      </div>

      <Link
        href={getLeaveDetailHref(leave.id, from)}
        className="shrink-0 self-start text-sm font-medium text-primary hover:underline sm:self-center"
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
