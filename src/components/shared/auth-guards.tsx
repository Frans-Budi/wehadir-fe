"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getSafeRedirect, paths } from "@/lib/routes";
import type { Role } from "@/types/models";

export function GuestOnly({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status !== "loading" && user) {
      const from = new URLSearchParams(window.location.search).get("from");
      router.replace(getSafeRedirect(user.role, from));
    }
  }, [router, status, user]);

  if (status === "loading") {
    return <FullPageLoader />;
  }

  if (user) {
    return <FullPageLoader label="Mengalihkan…" />;
  }

  return <>{children}</>;
}

export function RequireRole({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const { status, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    const current = `${pathname}${window.location.search}`;

    if (!user) {
      router.replace(`${paths.login}?from=${encodeURIComponent(current)}`);
      return;
    }

    if (user.role !== role) {
      router.replace(`${paths.forbidden}?from=${encodeURIComponent(current)}`);
    }
  }, [pathname, role, router, status, user]);

  if (status === "loading") {
    return <FullPageLoader />;
  }

  if (!user || user.role !== role) {
    return <FullPageLoader label="Mengalihkan…" />;
  }

  return <>{children}</>;
}
