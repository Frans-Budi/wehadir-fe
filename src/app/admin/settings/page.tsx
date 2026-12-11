import type { Metadata } from "next";
import { CompanySettingsContent } from "./_components/company-settings-content";

export const metadata: Metadata = {
  title: "Pengaturan Perusahaan",
  description: "Kelola profil dan aturan operasional perusahaan.",
};

export default function AdminSettingsPage() {
  return <CompanySettingsContent />;
}
