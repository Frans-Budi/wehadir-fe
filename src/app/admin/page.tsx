import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Ringkasan kehadiran dan aktivitas tim.",
};

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Ringkasan" title="Dashboard" />
    </div>
  );
}
