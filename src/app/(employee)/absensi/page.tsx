import type { Metadata } from "next"
import { AbsensiContent } from "./_components/absensi-content"

export const metadata: Metadata = {
  title: "Absensi",
  description: "Clock in dan clock out harian dengan bukti foto.",
}

export default function AbsensiPage() {
  return <AbsensiContent />
}
