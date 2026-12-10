"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  InformationCircleIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { Brand } from "@/components/shared/brand";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: Route;
  icon: ComponentProps<typeof HugeiconsIcon>["icon"];
};

const navItems = [
  {
    label: "Karyawan",
    href: "/admin/employees",
    icon: UserMultiple02Icon,
  },
  {
    label: "Absensi",
    href: "/admin/attendance",
    icon: Calendar03Icon,
  },
] as const satisfies ReadonlyArray<NavItem>;

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useSidebar();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="h-16 justify-center px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip="Absensi WFH">
              <Link href="/admin/employees">
                <Brand compact={state === "collapsed"} />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Manajemen</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive =
                  item.href === "/admin/attendance"
                    ? pathname.startsWith("/admin/attendance")
                    : pathname === item.href;

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.label}
                      isActive={isActive}
                      className={cn(
                        "h-9",
                        isActive &&
                          "bg-primary/15! font-medium text-primary! hover:bg-primary/20! hover:text-primary!",
                      )}
                    >
                      <Link href={item.href}>
                        <HugeiconsIcon icon={item.icon} strokeWidth={1.8} />
                        <span>{item.label}</span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="ml-auto size-1.5 shrink-0 rounded-full bg-brand-emerald group-data-[collapsible=icon]:hidden"
                          />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {state === "expanded" && (
          <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/60 p-3 text-xs leading-relaxed text-sidebar-foreground/80">
            <div className="mb-1 flex items-center gap-1.5 font-medium text-sidebar-foreground">
              <HugeiconsIcon
                icon={InformationCircleIcon}
                strokeWidth={1.8}
                className="size-3.5"
              />
              Catatan
            </div>
            HR dapat meninjau absensi, tetapi tidak dapat mengubahnya.
          </div>
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
