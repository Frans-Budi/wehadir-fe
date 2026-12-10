import type { Metadata } from "next";
import { ProfileContent } from "./_components/profile-content";

export const metadata: Metadata = {
  title: "Profil Akun",
  description: "Data akun pemilik perusahaan.",
};

export default function AdminProfilePage() {
  return <ProfileContent />;
}
