"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { LeaveStatusBadge } from "@/components/shared/badges";
import {
  getLeaveDurationLabel,
  getLeaveTypeLabel,
  LEAVE_STATUS_LABELS,
} from "@/features/leaves/lib/labels";
import { useDecideLeave } from "@/features/leaves/hooks/use-leaves";
import { getErrorMessage } from "@/lib/api-error";
import {
  formatJakartaDateTime,
  formatWorkDate,
} from "@/lib/date";
import { toast } from "sonner";
import type { LeaveRequest } from "@/types/models";

export function LeaveDetailDialog({
  leave,
  open,
  onOpenChange,
}: {
  leave: LeaveRequest | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const decideMutation = useDecideLeave()

  async function decide(status: "approved" | "rejected") {
    if (!leave) return

    try {
      const updated = await decideMutation.mutateAsync({
        leaveId: leave.id,
        status,
      })
      toast.success(
        `Pengajuan ${updated.employeeName} ${LEAVE_STATUS_LABELS[status].toLowerCase()}.`,
      )
      onOpenChange(false)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Detail cuti & izin</DialogTitle>
          <DialogDescription>
            {leave
              ? `Pengajuan ${getLeaveTypeLabel(leave.type).toLowerCase()} dari ${leave.employeeName}.`
              : undefined}
          </DialogDescription>
        </DialogHeader>

        {leave && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span
                className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(145deg,#19335a_0%,#0e6b50_100%)] text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                aria-hidden="true"
              >
                {leave.employeeName
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part.charAt(0).toUpperCase())
                  .join("")}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">{leave.employeeName}</p>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {leave.employeeCode}
                </p>
              </div>
              <LeaveStatusBadge
                status={leave.status}
                className="ml-auto shrink-0"
              />
            </div>

            <Separator />

            <dl className="divide-y text-sm">
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">Jenis</dt>
                <dd className="text-right font-medium">
                  {getLeaveTypeLabel(leave.type)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">Durasi</dt>
                <dd className="text-right">
                  {getLeaveDurationLabel(leave)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">Tanggal</dt>
                <dd className="text-right">
                  {formatWorkDate(leave.startDate)} →{" "}
                  {formatWorkDate(leave.endDate)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="shrink-0 text-muted-foreground">Alasan</dt>
                <dd className="text-right leading-relaxed">{leave.reason}</dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">Diajukan</dt>
                <dd className="text-right text-xs">
                  {formatJakartaDateTime(leave.createdAt)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">Keputusan</dt>
                <dd className="text-right text-xs">
                  {leave.decidedAt
                    ? formatJakartaDateTime(leave.decidedAt)
                    : "Menunggu keputusan HR"}
                </dd>
              </div>
            </dl>

            {leave.status === "pending" && (
              <Alert>
                <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
                <AlertTitle>Menunggu keputusan Anda</AlertTitle>
                <AlertDescription>
                  Karyawan yang disetujui tidak dihitung sebagai belum hadir
                  pada rentang tanggalnya.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        <DialogFooter>
          {leave?.status === "pending" ? (
            <>
              <Button
                variant="outline"
                disabled={decideMutation.isPending}
                onClick={() => void decide("rejected")}
                className="border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  strokeWidth={1.8}
                  data-icon="inline-start"
                />
                Tolak
              </Button>
              <Button
                disabled={decideMutation.isPending}
                onClick={() => void decide("approved")}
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
            </>
          ) : (
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Tutup
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
