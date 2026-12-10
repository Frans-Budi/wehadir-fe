import type { Metadata } from "next";
import { DashboardContent } from "../_components/dashboard-content";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Ringkasan kehadiran dan aktivitas tim hari ini.",
};

export default function AdminDashboardPage() {
  return <DashboardContent />;
}
