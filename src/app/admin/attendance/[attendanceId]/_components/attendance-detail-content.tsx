"use client";

import type { Route } from "next";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  File01Icon,
  Login03Icon,
  Logout03Icon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { AttendancePhoto } from "@/components/shared/attendance-photo";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAttendanceDetail } from "@/features/attendance/hooks/use-attendance";
import { useEmployeeDetail } from "@/features/employees/hooks/use-employees";
import { isWithinPath } from "@/lib/path";
import { isApiError, getErrorMessage } from "@/lib/api-error";
import { getInitials } from "@/lib/utils";
import { formatJakartaTime, formatWorkDate } from "@/lib/date";

const EYEBROW_CLASS =
  "text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground";

export function AttendanceDetailContent() {
  const params = useParams<{ attendanceId: string }>();
  const searchParams = useSearchParams();
  const attendanceId =
    typeof params.attendanceId === "string" ? params.attendanceId : undefined;
  const query = useAttendanceDetail(attendanceId);

  const fromParam = searchParams.get("from");
  const from: Route =
    fromParam && isWithinPath(fromParam, "/admin/attendance")
      ? (fromParam as Route)
      : "/admin/attendance";

  const record = query.data;
  const employeeQuery = useEmployeeDetail(record?.employeeId);

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link href={from}>
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.8} data-icon="inline-start" />
          Kembali ke absensi
        </Link>
      </Button>

      {query.isPending ? (
        <div className="w-full space-y-6 lg:max-w-[65%]">
          <Skeleton className="h-16 w-64 rounded-xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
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
      ) : (
        record && (
          <div className="w-full space-y-6 lg:max-w-[65%]">
            <PageHeader
              title="Detail Absensi"
              description={formatWorkDate(record.workDate)}
            />

            <Card className="flex-row items-center gap-4 p-4 shadow-sm sm:p-5">
              <Avatar className="size-12 shrink-0">
                <AvatarFallback className="bg-[linear-gradient(145deg,#19335a_0%,#0e6b50_100%)] text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
                  {getInitials(record.employeeName)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{record.employeeName}</p>
                {employeeQuery.isPending ? (
                  <Skeleton className="mt-1 h-4 w-44 rounded-md" />
                ) : (
                  employeeQuery.data?.email && (
                    <p className="truncate text-sm text-muted-foreground">
                      {employeeQuery.data.email}
                    </p>
                  )
                )}
              </div>

              <div className="shrink-0 text-right">
                <p className={EYEBROW_CLASS}>Tanggal kerja</p>
                <p className="mt-1 text-sm font-medium">
                  {formatWorkDate(record.workDate)}
                </p>
              </div>
            </Card>

            <Card className="gap-0 p-5 shadow-sm sm:p-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-muted/60 p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <HugeiconsIcon
                      icon={Login03Icon}
                      size={14}
                      strokeWidth={1.8}
                      className="text-primary"
                    />
                    Masuk
                  </p>
                  <p className="mt-1 font-mono text-lg font-medium text-tabular">
                    {formatJakartaTime(record.checkInAt)}
                    <span className="ml-1 text-xs font-normal text-muted-foreground">WIB</span>
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/60 p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <HugeiconsIcon
                      icon={Logout03Icon}
                      size={14}
                      strokeWidth={1.8}
                      className="text-primary"
                    />
                    Keluar
                  </p>
                  {record.checkOutAt ? (
                    <p className="mt-1 font-mono text-lg font-medium text-tabular">
                      {formatJakartaTime(record.checkOutAt)}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        WIB
                      </span>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-sm text-muted-foreground">—</p>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <figure className="space-y-1.5">
                  <figcaption className="text-xs font-medium text-muted-foreground">
                    Bukti masuk
                  </figcaption>
                  <AttendancePhoto
                    src={record.photoUrl}
                    alt={`Foto absen masuk ${record.employeeName} pada ${formatWorkDate(record.workDate)}`}
                    className="aspect-4/3 w-full rounded-xl object-cover"
                  />
                </figure>
                <figure className="space-y-1.5">
                  <figcaption className="text-xs font-medium text-muted-foreground">
                    Bukti keluar
                  </figcaption>
                  <AttendancePhoto
                    src={record.checkOutPhotoUrl ?? null}
                    alt={`Foto absen keluar ${record.employeeName} pada ${formatWorkDate(record.workDate)}`}
                    className="aspect-4/3 w-full rounded-xl object-cover"
                  />
                </figure>
              </div>

              {(record.note || record.checkOutNote) && (
                <div className="mt-4 space-y-1.5 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                  {record.note && (
                    <p>
                      <span className="font-medium text-foreground">Keterangan masuk:</span>{" "}
                      {record.note}
                    </p>
                  )}
                  {record.checkOutNote && (
                    <p>
                      <span className="font-medium text-foreground">Keterangan keluar:</span>{" "}
                      {record.checkOutNote}
                    </p>
                  )}
                </div>
              )}
            </Card>
          </div>
        )
      )}
    </div>
  );
}
