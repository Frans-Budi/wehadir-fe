import type { Metadata } from "next";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { AttendanceContent } from "./_components/attendance-content";

export const metadata: Metadata = {
  title: "Absensi",
  description: "Tinjau bukti check-in karyawan berdasarkan tanggal dan nama.",
};

export default function AttendancePage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <AttendanceContent />
    </Suspense>
  );
}
