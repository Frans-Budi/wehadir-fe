import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { getAuthSnapshot } from "@/lib/auth-snapshot.server";
import { getSafeRedirect } from "@/features/auth/lib/redirects";
import { LoginContent } from "./_components/login-content";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke dasbor Absensi WFH.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const snapshot = await getAuthSnapshot();

  // Skip the guest guard's redirect loader for a known session.
  if (snapshot?.auth) {
    const params = await searchParams;
    const from = typeof params.from === "string" ? params.from : null;
    redirect(getSafeRedirect(snapshot.auth.user.role, from));
  }

  return (
    <Suspense fallback={<FullPageLoader />}>
      <LoginContent />
    </Suspense>
  );
}
