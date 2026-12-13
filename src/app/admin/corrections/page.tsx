import type { Metadata } from "next";
import { CorrectionsContent } from "./_components/corrections-content";

export const metadata: Metadata = {
  title: "Lupa Absen",
  description: "Antrean pengajuan lupa absen karyawan.",
};

export default function AdminCorrectionsPage() {
  return <CorrectionsContent />;
}
