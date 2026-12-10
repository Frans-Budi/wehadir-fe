"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CalendarCheckIcon,
  Home01Icon,
  Settings01Icon,
  UserCircleIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { Brand } from "@/components/shared/brand";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: Route;
  icon: ComponentProps<typeof HugeiconsIcon>["icon"];
};

const mainNavItems = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: Home01Icon,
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
] as const satisfies ReadonlyArray<NavItem>;

const secondaryNavItems = [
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
] as const satisfies ReadonlyArray<NavItem>;

function isNavItemActive(href: Route, pathname: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin/attendance") {
    return pathname.startsWith("/admin/attendance");
  }

  return pathname === href;
}

function SidebarNavItems({ items, pathname }: { items: ReadonlyArray<NavItem>; pathname: string }) {
  return (
    <SidebarMenu className="gap-1">
      {items.map((item) => {
        const isActive = isNavItemActive(item.href, pathname);

        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              tooltip={item.label}
              isActive={isActive}
              className={cn(
                "h-10 gap-3 rounded-xl px-3.5 text-[15px] font-medium text-sidebar-foreground/80 [&_svg]:size-5! hover:bg-sidebar-accent hover:text-sidebar-foreground",
                "group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:[&_svg]:size-4!",
                isActive &&
                  "bg-primary/10! font-semibold! text-primary! hover:bg-primary/15! hover:text-primary!",
              )}
            >
              <Link href={item.href}>
                <HugeiconsIcon icon={item.icon} strokeWidth={1.8} />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useSidebar();
  const { user } = useAuth();
  const companyName = user?.companyName ?? "Wehadir";
  const collapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader
        className={cn("border-b border-sidebar-border/70", collapsed ? "p-1.5" : "px-4 pt-3 pb-3")}
      >
        <Link
          href="/admin"
          aria-label="Wehadir — Dashboard"
          className={cn(
            "flex min-w-0 items-center rounded-xl outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-sidebar-ring",
            collapsed && "justify-center",
          )}
        >
          <Brand size={collapsed ? "default" : "lg"} compact={collapsed} subtitle={companyName} />
        </Link>
      </SidebarHeader>

      <SidebarContent className={cn("pt-4 pb-2", collapsed ? "px-1.5" : "px-3")}>
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarNavItems items={mainNavItems} pathname={pathname} />
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="mx-3 my-3 bg-sidebar-border/70" />

        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarNavItems items={secondaryNavItems} pathname={pathname} />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className={cn("pt-2 pb-4", collapsed ? "px-2" : "px-4")}>
        {!collapsed && (
          <p className="text-[12px] font-medium tracking-[0.01em] text-sidebar-foreground/50">
            Wehadir BackOffice · © {new Date().getFullYear()}
          </p>
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
