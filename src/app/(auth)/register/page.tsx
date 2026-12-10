import type { Metadata } from "next";
import { RegisterContent } from "./_components/register-content";

export const metadata: Metadata = {
  title: "Daftar Perusahaan",
  description: "Daftarkan perusahaan dan akun pemilik Absensi WFH.",
};

export default function RegisterPage() {
  return <RegisterContent />;
}
