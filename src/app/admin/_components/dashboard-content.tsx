"use client";

import {
  CalendarCheckIcon,
  CalendarOffIcon,
  Clock01Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useDailySummary } from "@/features/attendance/hooks/use-attendance";
import { getWorkPolicy } from "@/features/attendance/lib/status";
import { useCompany } from "@/features/company/hooks/use-company";
import { getErrorMessage } from "@/lib/api-error";
import { getJakartaGreeting, getJakartaDateString, getJakartaTodayLabel } from "@/lib/date";
import { formatTimeLabel } from "@/lib/work-time";
import { RecentActivityCard } from "./recent-activity-card";

export function DashboardContent() {
  const { user } = useAuth();
  const today = getJakartaTodayLabel();
  const summaryQuery = useDailySummary(getJakartaDateString());
  const companyQuery = useCompany();

  const firstName = (user?.name ?? "").trim().split(/\s+/)[0] ?? "";
  const summary = summaryQuery.data;
  const policy = getWorkPolicy(companyQuery.data);
  const lateRuleHint =
    policy.lateToleranceMinutes && policy.lateToleranceMinutes > 0
      ? `Check-in setelah ${formatTimeLabel(policy.workStartTime)} WIB + ${policy.lateToleranceMinutes} menit`
      : `Check-in setelah ${formatTimeLabel(policy.workStartTime)} WIB`;
  const presencePercent =
    summary && summary.activeEmployees > 0
      ? Math.round((summary.present / summary.activeEmployees) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${getJakartaGreeting()}, ${firstName} 👋`}
        description={`${today} · Ringkasan operasional hari ini`}
      />

      {summaryQuery.isPending && !summary ? (
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : summaryQuery.isError ? (
        <ErrorState
          title="Ringkasan tidak dapat dimuat"
          description={getErrorMessage(summaryQuery.error)}
          onRetry={() => void summaryQuery.refetch()}
        />
      ) : summary ? (
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Karyawan Aktif"
            value={summary.activeEmployees}
            hint="Siap bekerja hari ini"
            icon={UserMultiple02Icon}
            tone="primary"
            href="/admin/employees"
          />
          <StatCard
            label="Hadir Hari Ini"
            value={summary.present}
            hint={`${presencePercent}% kehadiran`}
            icon={CalendarCheckIcon}
            tone="success"
            href="/admin/attendance"
          />
          <StatCard
            label="Terlambat"
            value={summary.late}
            hint={lateRuleHint}
            icon={Clock01Icon}
            tone="warning"
            href="/admin/attendance"
          />
          <StatCard
            label="Sedang Cuti"
            value={summary.onLeave}
            hint="Cuti disetujui hari ini"
            icon={CalendarOffIcon}
            tone="muted"
            href="/admin/leaves"
          />
        </div>
      ) : null}

      <RecentActivityCard className="w-full lg:max-w-[65%]" />
    </div>
  );
}
