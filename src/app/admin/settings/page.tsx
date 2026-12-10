import type { Metadata } from "next";
import { CompanySettingsContent } from "./_components/company-settings-content";

export const metadata: Metadata = {
  title: "Pengaturan Perusahaan",
  description: "Kelola nama dan alamat perusahaan.",
};

export default function AdminSettingsPage() {
  return <CompanySettingsContent />;
}
