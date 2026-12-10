"use client";

import type { Route } from "next";
import { usePathname, useSearchParams } from "next/navigation";
import { ErrorScreen } from "@/components/shared/error-screen";
import { getRoleHome } from "@/features/auth/lib/redirects";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function ForbiddenContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const home: Route = user ? getRoleHome(user.role) : "/login";

  const from = searchParams.get("from");
  const location = from && from.startsWith("/") ? from : pathname;

  return (
    <ErrorScreen
      code="403"
      title="Akses ditolak"
      description={
        <>
          Alamat{" "}
          <span className="font-mono font-medium break-all text-foreground">
            {location}
          </span>{" "}
          tidak dapat diakses dengan peran akun Anda.
        </>
      }
      action={{
        label: user ? "Kembali ke Dashboard" : "Masuk",
        href: home,
      }}
    />
  );
}
