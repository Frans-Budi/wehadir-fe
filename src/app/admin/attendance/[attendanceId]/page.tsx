import type { Metadata } from "next";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { AttendanceDetailContent } from "./_components/attendance-detail-content";

export const metadata: Metadata = {
  title: "Detail Absensi",
  description: "Detail bukti check-in karyawan.",
};

export default function AttendanceDetailPage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <AttendanceDetailContent />
    </Suspense>
  );
}
