import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthSnapshot } from "@/lib/auth-snapshot.server";
import { getRoleHome } from "@/features/auth/lib/redirects";
import { RegisterContent } from "./_components/register-content";

export const metadata: Metadata = {
  title: "Daftar Perusahaan",
  description: "Daftarkan perusahaan dan akun pemilik Absensi WFH.",
};

export default async function RegisterPage() {
  const snapshot = await getAuthSnapshot();

  if (snapshot?.auth) {
    redirect(getRoleHome(snapshot.auth.user.role));
  }

  return <RegisterContent />;
}
