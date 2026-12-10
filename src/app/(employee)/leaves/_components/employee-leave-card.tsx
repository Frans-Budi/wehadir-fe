"use client";

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Calendar03Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons"
import { Card } from "@/components/ui/card"
import { LeaveStatusBadge } from "@/components/shared/badges"
import {
  getLeaveDurationLabel,
  getLeaveTypeLabel,
} from "@/features/leaves/lib/labels"
import { formatWorkDate } from "@/lib/date"
import type { LeaveRequest } from "@/types/models"

/** Compact card for the employee's own submissions. */
export function EmployeeLeaveCard({ leave }: { leave: LeaveRequest }) {
  return (
    <Card className="gap-0 p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-semibold">
              {getLeaveTypeLabel(leave.type)}
            </p>
            <LeaveStatusBadge status={leave.status} />
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {getLeaveDurationLabel(leave)}
          </p>
        </div>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <HugeiconsIcon
            icon={Calendar03Icon}
            size={15}
            strokeWidth={1.8}
            className="shrink-0"
          />
          <span className="font-medium text-foreground">
            {formatWorkDate(leave.startDate)}
          </span>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={14}
            strokeWidth={1.8}
            className="shrink-0"
            aria-hidden="true"
          />
          <span className="font-medium text-foreground">
            {formatWorkDate(leave.endDate)}
          </span>
        </p>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {leave.reason}
      </p>

      {leave.status === "pending" && (
        <p className="mt-3 rounded-xl bg-warning/10 p-2.5 text-xs text-warning-foreground dark:text-warning">
          Menunggu keputusan HR. Kamu akan melihat statusnya berubah di sini.
        </p>
      )}
    </Card>
  )
}
