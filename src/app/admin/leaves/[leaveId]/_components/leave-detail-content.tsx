"use client";

import type { Route } from "next";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  ArrowLeft01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  File01Icon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { LeaveStatusBadge } from "@/components/shared/badges";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  getLeaveDurationLabel,
  getLeavePeriodLabel,
  getLeaveTimeLabel,
  getLeaveTypeLabel,
  LEAVE_STATUS_LABELS,
} from "@/features/leaves/lib/labels";
import {
  useDecideLeave,
  useLeaveDetail,
} from "@/features/leaves/hooks/use-leaves";
import { isWithinPath } from "@/lib/path";
import { isApiError, getErrorMessage } from "@/lib/api-error";
import { formatJakartaDateTime, formatWorkDate } from "@/lib/date";

export function LeaveDetailContent() {
  const params = useParams<{ leaveId: string }>();
  const searchParams = useSearchParams();
  const leaveId = typeof params.leaveId === "string" ? params.leaveId : undefined;
  const query = useLeaveDetail(leaveId);

  const fromParam = searchParams.get("from");
  const from: Route =
    fromParam && isWithinPath(fromParam, "/admin/leaves")
      ? (fromParam as Route)
      : "/admin/leaves";

  const leave = query.data;
  const decideMutation = useDecideLeave();

  async function decide(status: "approved" | "rejected") {
    if (!leaveId) return;

    try {
      const updated = await decideMutation.mutateAsync({ leaveId, status });
      toast.success(
        `Pengajuan ${updated.employeeName} ${LEAVE_STATUS_LABELS[status].toLowerCase()}.`,
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const backLink = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
      <Link href={from}>
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.8} data-icon="inline-start" />
        Kembali ke cuti & izin
      </Link>
    </Button>
  );

  return (
    <div className="space-y-6">
      {backLink}

      {query.isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-16 w-64 rounded-xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      ) : query.isError ? (
        isApiError(query.error) && query.error.status === 404 ? (
          <EmptyState
            icon={File01Icon}
            title="Pengajuan tidak ditemukan"
            description="Pengajuan cuti & izin ini mungkin sudah tidak tersedia."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href={from}>Kembali ke daftar</Link>
              </Button>
            }
          />
        ) : (
          <ErrorState
            title="Detail pengajuan tidak dapat dimuat"
            description={getErrorMessage(query.error)}
            onRetry={() => void query.refetch()}
          />
        )
      ) : (
        leave && (
          <>
            <PageHeader
              title={leave.employeeName}
              description={`${getLeaveTypeLabel(leave.type)} · ${getLeaveDurationLabel(leave)} · ${getLeavePeriodLabel(leave)}`}
              actions={<LeaveStatusBadge status={leave.status} />}
            />

            <Card className="w-full gap-0 p-5 shadow-sm sm:p-6 lg:max-w-[65%]">
              <dl className="divide-y text-sm">
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">Jenis</dt>
                  <dd className="text-right font-medium">{getLeaveTypeLabel(leave.type)}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">Durasi</dt>
                  <dd className="text-right">{getLeaveDurationLabel(leave)}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">Tanggal</dt>
                  <dd className="text-right">
                    {leave.durationType === "hour" || leave.startDate === leave.endDate
                      ? formatWorkDate(leave.startDate)
                      : `${formatWorkDate(leave.startDate)} → ${formatWorkDate(leave.endDate)}`}
                  </dd>
                </div>
                {leave.durationType === "hour" && (
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Waktu</dt>
                    <dd className="text-right">{getLeaveTimeLabel(leave)}</dd>
                  </div>
                )}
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

              {leave.status === "pending" ? (
                <Alert className="mt-4">
                  <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
                  <AlertTitle>Menunggu keputusan Anda</AlertTitle>
                  <AlertDescription>
                    Karyawan yang disetujui tidak dihitung sebagai belum hadir pada rentang
                    tanggalnya.
                  </AlertDescription>
                </Alert>
              ) : (
                <p className="mt-4 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                  Pengajuan ini sudah {LEAVE_STATUS_LABELS[leave.status].toLowerCase()} dan tidak
                  dapat diputuskan ulang.
                </p>
              )}

              {leave.attachmentUrl && (
                <figure className="mt-4 space-y-1.5">
                  <figcaption className="text-xs font-medium text-muted-foreground">
                    Dokumen pendukung
                  </figcaption>
                  <a
                    href={leave.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-xl border bg-muted/40"
                  >
                    <img
                      src={leave.attachmentUrl}
                      alt={`Dokumen pendukung pengajuan ${leave.employeeName}`}
                      className="max-h-80 w-full object-contain"
                    />
                  </a>
                </figure>
              )}

              {leave.status === "pending" && (
                <div className="mt-5 flex justify-end gap-2">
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
                </div>
              )}
            </Card>
          </>
        )
      )}
    </div>
  );
}
