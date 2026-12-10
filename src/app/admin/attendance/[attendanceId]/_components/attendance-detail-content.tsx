"use client";

import type { Route } from "next";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  Calendar03Icon,
  File01Icon,
  Image01Icon,
  InformationCircleIcon,
  LockKeyIcon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { ReadOnlyBadge, RecordedBadge } from "@/components/shared/badges";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { AttendancePhoto } from "@/components/shared/attendance-photo";
import { useAttendanceDetail } from "@/features/attendance/hooks/use-attendance";
import { isWithinPath } from "@/lib/path";
import { isApiError, getErrorMessage } from "@/lib/api-error";
import { formatFileSize } from "@/lib/utils";
import { formatJakartaDateTime, formatJakartaTimeWithSeconds, formatWorkDate } from "@/lib/date";

export function AttendanceDetailContent() {
  const params = useParams<{ attendanceId: string }>();
  const searchParams = useSearchParams();
  const attendanceId = typeof params.attendanceId === "string" ? params.attendanceId : undefined;
  const query = useAttendanceDetail(attendanceId);
  const fromParam = searchParams.get("from");
  const from: Route =
    fromParam && isWithinPath(fromParam, "/admin/attendance")
      ? (fromParam as Route)
      : "/admin/attendance";

  const record = query.data;

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link href={from}>
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.8} data-icon="inline-start" />
          Kembali ke absensi
        </Link>
      </Button>

      {query.isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <Skeleton className="aspect-4/3 w-full rounded-2xl" />
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        </div>
      ) : query.isError ? (
        isApiError(query.error) && query.error.status === 404 ? (
          <EmptyState
            icon={File01Icon}
            title="Catatan tidak ditemukan"
            description="Catatan absensi ini mungkin sudah tidak tersedia."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href={from}>Kembali ke daftar absensi</Link>
              </Button>
            }
          />
        ) : (
          <ErrorState
            title="Detail absensi tidak dapat dimuat"
            description={getErrorMessage(query.error)}
            onRetry={() => void query.refetch()}
          />
        )
      ) : record ? (
        <>
          <PageHeader
            title={record.employeeName}
            description={`${formatWorkDate(record.workDate)} · ${record.employeeCode}`}
            actions={
              <>
                {record.source === "manual" && (
                  <Badge variant="secondary">Input manual</Badge>
                )}
                <RecordedBadge />
                <ReadOnlyBadge />
              </>
            }
          />

          <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
            <Card className="gap-0 overflow-hidden py-0 shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <HugeiconsIcon
                    icon={Image01Icon}
                    size={16}
                    strokeWidth={1.8}
                    className="text-primary"
                  />
                  Foto check-in
                </div>
                <Badge variant="secondary">Privat</Badge>
              </div>
              <div className="bg-muted/40 p-3 sm:p-4">
                <AttendancePhoto
                  src={record.photoUrl}
                  alt={`Foto check-in ${record.employeeName} pada ${formatWorkDate(record.workDate)}`}
                  fit="contain"
                  className="aspect-4/3 w-full rounded-xl border"
                />
              </div>
              <div className="flex items-start gap-2 border-t px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                <HugeiconsIcon
                  icon={LockKeyIcon}
                  size={15}
                  strokeWidth={1.8}
                  className="mt-0.5 shrink-0"
                />
                <p>
                  {record.source === "manual"
                    ? "Catatan ini dibuat melalui input manual HR sehingga tidak memiliki foto."
                    : "Foto adalah bukti privat. Akses diberikan melalui URL bertanda tangan berumur pendek oleh backend."}
                </p>
              </div>
            </Card>

            <div className="space-y-4">
              <Card className="gap-0 p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <HugeiconsIcon
                    icon={Calendar03Icon}
                    size={16}
                    strokeWidth={1.8}
                    className="text-primary"
                  />
                  <h2 className="font-semibold tracking-tight">Metadata catatan</h2>
                </div>
                <Separator className="my-3" />

                <dl className="divide-y text-sm">
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Karyawan</dt>
                    <dd className="text-right font-medium">{record.employeeName}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Kode karyawan</dt>
                    <dd className="font-mono text-xs">{record.employeeCode}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Tanggal kerja</dt>
                    <dd className="text-right">{formatWorkDate(record.workDate)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Sumber catatan</dt>
                    <dd className="text-right text-xs">
                      {record.source === "manual"
                        ? "Input manual oleh HR"
                        : "Check-in mandiri"}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Waktu check-in</dt>
                    <dd className="font-mono text-sm whitespace-nowrap text-tabular">
                      {formatJakartaTimeWithSeconds(record.checkInAt)} WIB
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Timestamp server</dt>
                    <dd className="text-right text-xs">
                      {formatJakartaDateTime(record.checkInAt)}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Zona waktu</dt>
                    <dd className="text-right text-xs">Asia/Jakarta (WIB)</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Format foto</dt>
                    <dd className="text-right text-xs uppercase">
                      {record.photoMime.replace("image/", "")}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Ukuran foto</dt>
                    <dd className="text-right text-xs">{formatFileSize(record.photoSize)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">ID catatan</dt>
                    <dd
                      className="max-w-[55%] text-right font-mono text-[11px] break-all"
                      title={record.id}
                    >
                      {record.id}
                    </dd>
                  </div>
                </dl>
              </Card>

              <Alert>
                <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={1.8} />
                <AlertTitle>Catatan hanya baca</AlertTitle>
                <AlertDescription>
                  HR dapat meninjau bukti kehadiran, tetapi tidak dapat mengubah atau menghapus
                  catatan absensi.
                </AlertDescription>
              </Alert>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
