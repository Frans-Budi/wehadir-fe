import type { Metadata } from "next";
import { AttendanceDetailContent } from "./_components/attendance-detail-content";

export const metadata: Metadata = {
  title: "Detail Absensi",
  description: "Rekap jam masuk dan keluar beserta bukti foto.",
};

export default function EmployeeAttendanceDetailPage() {
  return <AttendanceDetailContent />;
}
