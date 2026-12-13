"use client";

import type { Route } from "next";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, File01Icon } from "@hugeicons/core-free-icons";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LeaveDetailCard } from "@/features/leaves/components/leave-detail-card";
import { useLeaveDetail } from "@/features/leaves/hooks/use-leaves";
import { isWithinPath } from "@/lib/path";
import { isApiError, getErrorMessage } from "@/lib/api-error";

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
          <Skeleton className="h-72 w-full lg:max-w-[65%] rounded-2xl" />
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
        query.data && <LeaveDetailCard leave={query.data} canDecide />
      )}
    </div>
  );
}
