"use client";

import type { Route } from "next";
import { usePathname } from "next/navigation";
import { ErrorScreen } from "@/components/shared/error-screen";
import { getRoleHome } from "@/features/auth/lib/redirects";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function NotFoundContent() {
  const pathname = usePathname();
  const { user } = useAuth();
  const home: Route = user ? getRoleHome(user.role) : "/login";

  return (
    <ErrorScreen
      code="404"
      title="Halaman tidak ditemukan"
      description={
        <>
          Alamat{" "}
          <span className="font-mono font-medium break-all text-foreground">
            {pathname}
          </span>{" "}
          tidak tersedia.
        </>
      }
      action={{
        label: user ? "Kembali ke Dashboard" : "Masuk",
        href: home,
      }}
    />
  );
}
