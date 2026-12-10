"use client";

import {
  CalendarCheckIcon,
  CalendarOffIcon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { AppSidebar, type SidebarNavItem } from "./app-sidebar";
import { useAuth } from "@/features/auth/hooks/use-auth";

const employeeMainNavItems = [
  {
    label: "Absensi",
    href: "/absensi",
    icon: CalendarCheckIcon,
  },
  {
    label: "Cuti & Izin",
    href: "/leaves",
    icon: CalendarOffIcon,
  },
] as const satisfies ReadonlyArray<SidebarNavItem>;

const employeeSecondaryNavItems = [
  {
    label: "Profil Akun",
    href: "/profile",
    icon: UserCircleIcon,
  },
] as const satisfies ReadonlyArray<SidebarNavItem>;

/** Employee shell: Absensi, Cuti & Izin, and Profil Akun. */
export function EmployeeSidebar() {
  const { user } = useAuth();

  return (
    <AppSidebar
      homeHref="/absensi"
      brandAriaLabel="Wehadir — Absensi"
      brandSubtitle={user?.companyName ?? "Wehadir"}
      mainNavItems={employeeMainNavItems}
      secondaryNavItems={employeeSecondaryNavItems}
      footerNote={`Wehadir Karyawan · © ${new Date().getFullYear()}`}
    />
  );
}
