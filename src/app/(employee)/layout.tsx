import type { ReactNode } from "react";
import { RequireRole } from "@/components/shared/auth-guards";
import { EmployeeLayout } from "@/components/layout/employee-layout";

export default function EmployeeGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireRole role="employee">
      <EmployeeLayout>{children}</EmployeeLayout>
    </RequireRole>
  );
}
