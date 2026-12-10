import type { Metadata } from "next";
import { CheckInContent } from "./_components/check-in-content";

export const metadata: Metadata = {
  title: "Check-in Harian",
  description: "Kirim bukti kehadiran harian dengan foto.",
};

export default function CheckInPage() {
  return <CheckInContent />;
}
