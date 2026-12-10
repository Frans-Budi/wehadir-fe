import type { Metadata } from "next";
import { EmployeesContent } from "./_components/employees-content";

export const metadata: Metadata = {
  title: "Karyawan",
  description: "Kelola data master karyawan dan status akun.",
};

export default function EmployeesPage() {
  return <EmployeesContent />;
}
