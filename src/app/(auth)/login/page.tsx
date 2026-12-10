import type { Metadata } from "next";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { LoginContent } from "./_components/login-content";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke dasbor Absensi WFH.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <LoginContent />
    </Suspense>
  );
}
