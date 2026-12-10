"use client";

import type { Route } from "next"
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getSafeRedirect } from "@/features/auth/lib/redirects";
import {
  writeAnonymousSnapshot,
  writeAuthSnapshot,
} from "@/lib/auth-snapshot";
import type { Role } from "@/types/models";

export function GuestOnly({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status !== "loading" && user) {
      const from = new URLSearchParams(window.location.search).get("from");
      writeAuthSnapshot(user);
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
      writeAnonymousSnapshot();
      router.replace(`/login?from=${encodeURIComponent(current)}` as Route);
      return;
    }

    if (user.role !== role) {
      writeAuthSnapshot(user);
      router.replace(`/403?from=${encodeURIComponent(current)}` as Route);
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
