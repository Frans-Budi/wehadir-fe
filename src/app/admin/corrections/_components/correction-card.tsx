"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { CorrectionStatusBadge } from "@/components/shared/badges";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useDecideCorrection } from "@/features/attendance/hooks/use-attendance";
import {
  CORRECTION_STATUS_LABELS,
  getCorrectionTypeLabel,
} from "@/features/attendance/lib/labels";
import { getErrorMessage } from "@/lib/api-error";
import { formatJakartaDateTime, formatWorkDateShort } from "@/lib/date";
import { cn, getInitials } from "@/lib/utils";
import type { AttendanceCorrection, AttendanceCorrectionStatus } from "@/types/models";

export function CorrectionCard({ correction }: { correction: AttendanceCorrection }) {
  const decideMutation = useDecideCorrection();
  const busy = decideMutation.isPending;
  const busyId = decideMutation.variables?.correctionId;

  async function decide(status: Exclude<AttendanceCorrectionStatus, "pending">) {
    try {
      const updated = await decideMutation.mutateAsync({
        correctionId: correction.id,
        status,
      });
      toast.success(
        `Pengajuan ${updated.employeeName} ${CORRECTION_STATUS_LABELS[status].toLowerCase()}.`,
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-[min(var(--radius-4xl),24px)] bg-card p-4 text-sm shadow-sm ring-1 ring-foreground/5 sm:flex-row sm:items-start sm:gap-4 sm:p-5">
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold",
          "bg-[linear-gradient(145deg,#19335a_0%,#0e6b50_100%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]",
        )}
        aria-hidden="true"
      >
        {getInitials(correction.employeeName)}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-base font-semibold">{correction.employeeName}</p>
          <CorrectionStatusBadge status={correction.status} />
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {getCorrectionTypeLabel(correction.type)} ·{" "}
          {formatWorkDateShort(correction.workDate)}
        </p>
        <p className="mt-0.5 font-mono text-sm text-tabular">{correction.time} WIB</p>
        <p className="mt-1.5 text-sm text-muted-foreground">{correction.reason}</p>
        <p className="mt-1 text-xs text-muted-foreground/80">
          Diajukan {formatJakartaDateTime(correction.createdAt)}
          {correction.decidedAt &&
            ` · Keputusan ${formatJakartaDateTime(correction.decidedAt)}`}
        </p>
      </div>

      {correction.status === "pending" && (
        <div className="flex shrink-0 gap-2 sm:self-center">
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => void decide("rejected")}
            className="border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.8} data-icon="inline-start" />
            Tolak
          </Button>
          <Button disabled={busy} onClick={() => void decide("approved")}>
            {busy && busyId === correction.id ? (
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
    </div>
  );
}
