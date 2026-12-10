import type { Metadata } from "next";
import { LeavesContent } from "./_components/leaves-content";

export const metadata: Metadata = {
  title: "Cuti & Izin",
  description: "Kelola pengajuan cuti dan izin karyawan.",
};

export default function AdminLeavesPage() {
  return <LeavesContent />;
}
