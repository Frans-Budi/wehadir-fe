import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthSnapshot } from "@/lib/auth-snapshot.server";
import { getRoleHome } from "@/features/auth/lib/redirects";
import { RegisterOtpContent } from "./_components/register-otp-content";

export const metadata: Metadata = {
  title: "Verifikasi Email",
  description: "Verifikasi kode email untuk mengaktifkan akun Absensi WFH.",
};

export default async function RegisterOtpPage() {
  const snapshot = await getAuthSnapshot();

  if (snapshot?.auth) {
    redirect(getRoleHome(snapshot.auth.user.role));
  }

  return <RegisterOtpContent />;
}
