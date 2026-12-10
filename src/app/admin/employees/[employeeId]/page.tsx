import type { Metadata } from "next";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { EmployeeDetailContent } from "./_components/employee-detail-content";

export const metadata: Metadata = {
  title: "Detail Karyawan",
  description: "Data master dan status akun karyawan.",
};

export default function EmployeeDetailPage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <EmployeeDetailContent />
    </Suspense>
  );
}
