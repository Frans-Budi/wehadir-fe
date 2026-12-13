import type { Metadata } from "next";
import { LeaveDetailContent } from "./_components/leave-detail-content";

export const metadata: Metadata = {
  title: "Detail Cuti & Izin",
  description: "Detail pengajuan cuti dan izin Anda.",
};

export default function EmployeeLeaveDetailPage() {
  return <LeaveDetailContent />;
}
