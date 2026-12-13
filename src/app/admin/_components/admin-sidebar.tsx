"use client";

import {
  AlarmClockOffIcon,
  CalendarCheckIcon,
  CalendarOffIcon,
  Home09Icon,
  Settings01Icon,
  UserCircleIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import {
  AppSidebar,
  type SidebarNavItem,
} from "@/components/layout/app-sidebar";
import { useAuth } from "@/features/auth/hooks/use-auth";

const adminMainNavItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: Home09Icon,
  },
  {
    label: "Karyawan",
    href: "/admin/employees",
    icon: UserMultiple02Icon,
  },
  {
    label: "Absensi",
    href: "/admin/attendance",
    icon: CalendarCheckIcon,
  },
  {
    label: "Cuti & Izin",
    href: "/admin/leaves",
    icon: CalendarOffIcon,
  },
  {
    label: "Lupa Absen",
    href: "/admin/corrections",
    icon: AlarmClockOffIcon,
  },
] as const satisfies ReadonlyArray<SidebarNavItem>;

const adminSecondaryNavItems = [
  {
    label: "Pengaturan",
    href: "/admin/settings",
    icon: Settings01Icon,
  },
  {
    label: "Profil Akun",
    href: "/admin/profile",
    icon: UserCircleIcon,
  },
] as const satisfies ReadonlyArray<SidebarNavItem>;

/** BackOffice shell used by the admin pages. */
export function AdminSidebar() {
  const { user } = useAuth();

  return (
    <AppSidebar
      homeHref="/admin/dashboard"
      brandAriaLabel="Wehadir — Dashboard"
      mainNavItems={adminMainNavItems}
      secondaryNavItems={adminSecondaryNavItems}
      footerNote={`Wehadir BackOffice · © ${new Date().getFullYear()}`}
      brandSubtitle={user?.companyName ?? "Wehadir"}
    />
  );
}
