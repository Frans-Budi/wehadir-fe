import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Profil Akun",
  description: "Informasi akun dan profil pengguna.",
};

export default function AdminProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Akun" title="Profil Akun" />
    </div>
  );
}
