"use client";

import type { ReactNode } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { LeaveStatusBadge } from "@/components/shared/badges";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  getLeaveDurationLabel,
  getLeaveTypeLabel,
  LEAVE_STATUS_LABELS,
} from "@/features/leaves/lib/labels";
import { useDecideLeave } from "@/features/leaves/hooks/use-leaves";
import { getErrorMessage } from "@/lib/api-error";
import { formatJakartaDateShort, formatJakartaTime, formatWorkDateShort } from "@/lib/date";
import { cn, getInitials } from "@/lib/utils";
import type { LeaveRequest } from "@/types/models";

export function LeaveDetailCard({
  leave,
  canDecide = false,
}: {
  leave: LeaveRequest;
  canDecide?: boolean;
}) {
  const decideMutation = useDecideLeave();

  async function decide(status: "approved" | "rejected") {
    if (!canDecide) return;

    try {
      const updated = await decideMutation.mutateAsync({ leaveId: leave.id, status });
      toast.success(
        `Pengajuan ${updated.employeeName} ${LEAVE_STATUS_LABELS[status].toLowerCase()}.`,
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Card className="w-full gap-0 p-5 shadow-sm sm:p-6 lg:max-w-[65%]">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar className="size-14 shrink-0">
          <AvatarFallback className="bg-[linear-gradient(145deg,#19335a_0%,#0e6b50_100%)] text-base font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
            {getInitials(leave.employeeName)}
          </AvatarFallback>
        </Avatar>
        <h1 className="min-w-0 flex-1 text-xl font-semibold tracking-tight sm:text-2xl">
          {leave.employeeName}
        </h1>
        <LeaveStatusBadge status={leave.status} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-3">
        <DetailField label="Kategori" value={getLeaveTypeLabel(leave.type)} />
        <DetailField
          label="Diajukan"
          value={`${formatJakartaDateShort(leave.createdAt)} ${formatJakartaTime(leave.createdAt)}`}
        />
        <DetailField label="Durasi" value={getLeaveDurationLabel(leave)} />
        <DetailField label="Dari" value={formatWorkDateShort(leave.startDate)} />
        <DetailField label="Sampai" value={formatWorkDateShort(leave.endDate)} />
        <DetailField
          label="Jam"
          value={
            leave.durationType === "hour" && leave.startTime && leave.endTime
              ? `${leave.startTime} – ${leave.endTime}`
              : "—"
          }
          muted={!leave.startTime || !leave.endTime}
        />
        <DetailField label="Alasan" className="sm:col-span-full">
          <p className="mt-1 text-sm leading-relaxed text-foreground">{leave.reason}</p>
        </DetailField>
        {leave.status !== "pending" && leave.decidedAt && (
          <DetailField label={LEAVE_STATUS_LABELS[leave.status]} className="sm:col-span-full">
            <p className="mt-1 text-sm font-semibold text-foreground">
              {formatJakartaDateShort(leave.decidedAt)} {formatJakartaTime(leave.decidedAt)}
            </p>
          </DetailField>
        )}
      </div>

      {leave.attachmentUrl && (
        <figure className="mt-6 space-y-2">
          <p className="text-sm text-muted-foreground">Dokumen pendukung</p>
          <a
            href={leave.attachmentUrl}
            target="_blank"
            rel="noreferrer"
            className="block overflow-hidden rounded-2xl border bg-muted/40"
          >
            <img
              src={leave.attachmentUrl}
              alt={`Dokumen pendukung pengajuan ${leave.employeeName}`}
              className="max-h-80 w-full object-contain"
            />
          </a>
        </figure>
      )}

      {canDecide && leave.status === "pending" && (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={decideMutation.isPending}
            onClick={() => void decide("rejected")}
            className="h-12 rounded-xl border-destructive/40 text-base font-semibold text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.8} data-icon="inline-start" />
            Tolak
          </Button>
          <Button
            type="button"
            size="lg"
            disabled={decideMutation.isPending}
            onClick={() => void decide("approved")}
            className="h-12 rounded-xl bg-brand-emerald text-base font-semibold text-white hover:bg-brand-emerald/90"
          >
            {decideMutation.isPending ? (
              <Spinner className="size-4" />
            ) : (
              <HugeiconsIcon
                icon={CheckmarkCircle02Icon}
                strokeWidth={1.8}
                data-icon="inline-start"
              />
            )}
            Setujui
          </Button>
        </div>
      )}
    </Card>
  );
}

function DetailField({
  label,
  value,
  muted = false,
  className,
  children,
}: {
  label: string;
  value?: ReactNode;
  muted?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-sm text-muted-foreground">{label}</p>
      {children ?? (
        <p
          className={cn(
            "mt-1 text-base font-semibold",
            muted ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {value}
        </p>
      )}
    </div>
  );
}
