import type { Metadata } from "next"
import { LeavesContent } from "./_components/leaves-content"

export const metadata: Metadata = {
  title: "Cuti & Izin",
  description: "Ajukan cuti, izin, atau sakit dan pantau statusnya.",
}

export default function LeavesPage() {
  return <LeavesContent />
}
