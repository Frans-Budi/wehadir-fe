import type { Metadata } from "next";
import { RegisterOtpContent } from "./_components/register-otp-content";

export const metadata: Metadata = {
  title: "Verifikasi Email",
  description: "Verifikasi kode email untuk mengaktifkan akun Absensi WFH.",
};

export default function RegisterOtpPage() {
  return <RegisterOtpContent />;
}
