import type { ReactNode } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { RequireRole } from "@/components/shared/auth-guards";

export default function AdminGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireRole role="hr_admin">
      <AdminLayout>{children}</AdminLayout>
    </RequireRole>
  );
}
