import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Pengaturan",
  description: "Pengaturan workspace dan preferensi aplikasi.",
};

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Preferensi" title="Pengaturan" />
    </div>
  );
}
