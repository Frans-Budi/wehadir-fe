import type { Metadata } from "next";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { LeaveDetailContent } from "./_components/leave-detail-content";

export const metadata: Metadata = {
  title: "Detail Cuti & Izin",
  description: "Detail pengajuan cuti, izin, atau sakit karyawan.",
};

export default function LeaveDetailPage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <LeaveDetailContent />
    </Suspense>
  );
}
