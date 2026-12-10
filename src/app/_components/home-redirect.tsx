"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getRoleHome } from "@/features/auth/lib/redirects";
import {
  writeAnonymousSnapshot,
  writeAuthSnapshot,
} from "@/lib/auth-snapshot";

export function HomeRedirect() {
  const { status, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (user) {
      writeAuthSnapshot(user);
      router.replace(getRoleHome(user.role));
    } else {
      writeAnonymousSnapshot();
      router.replace("/login");
    }
  }, [router, status, user]);

  return <FullPageLoader label={status === "loading" ? "Memuat…" : "Mengalihkan…"} />;
}
