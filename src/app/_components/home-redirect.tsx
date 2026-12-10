"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getRoleHome, paths } from "@/lib/routes";

export function HomeRedirect() {
  const { status, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    router.replace(user ? getRoleHome(user.role) : paths.login);
  }, [router, status, user]);

  return <FullPageLoader label={status === "loading" ? "Memuat…" : "Mengalihkan…"} />;
}
