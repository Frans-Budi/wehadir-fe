"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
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
import { cn } from "@/lib/utils";

type NavIcon = ComponentProps<typeof HugeiconsIcon>["icon"];

export type SidebarNavItem = {
  label: string;
  href: Route;
  icon: NavIcon;
};

export interface AppSidebarProps {
  homeHref: Route;
  brandAriaLabel: string;
  brandSubtitle?: string;
  mainNavItems: ReadonlyArray<SidebarNavItem>;
  secondaryNavItems?: ReadonlyArray<SidebarNavItem>;
  footerNote: string;
}

/** Prefix-based matching; the longest matching href wins. */
function isNavItemActive(
  item: SidebarNavItem,
  items: ReadonlyArray<SidebarNavItem>,
  pathname: string,
): boolean {
  if (!pathname.startsWith(item.href)) return false;

  return !items.some(
    (other) =>
      other.href !== item.href &&
      pathname.startsWith(other.href) &&
      other.href.length > item.href.length,
  );
}

function SidebarNavItems({
  items,
  pathname,
}: {
  items: ReadonlyArray<SidebarNavItem>;
  pathname: string;
}) {
  return (
    <SidebarMenu className="gap-1">
      {items.map((item) => {
        const isActive = isNavItemActive(item, items, pathname);

        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              tooltip={item.label}
              isActive={isActive}
              className={cn(
                "h-10 gap-3 rounded-xl px-3.5 text-[14px] font-medium text-sidebar-foreground/80 [&_svg]:size-5! hover:bg-sidebar-accent hover:text-sidebar-foreground",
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

/** Generic sidebar shell shared by the admin and employee layouts. */
export function AppSidebar({
  homeHref,
  brandAriaLabel,
  brandSubtitle,
  mainNavItems,
  secondaryNavItems,
  footerNote,
}: AppSidebarProps) {
  const pathname = usePathname();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader
        className={cn("border-b border-sidebar-border/70", collapsed ? "p-1.5" : "px-4 pt-3 pb-3")}
      >
        <Link
          href={homeHref}
          aria-label={brandAriaLabel}
          className={cn(
            "flex min-w-0 items-center rounded-xl outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-sidebar-ring",
            collapsed && "justify-center",
          )}
        >
          <Brand size={collapsed ? "default" : "lg"} compact={collapsed} subtitle={brandSubtitle} />
        </Link>
      </SidebarHeader>

      <SidebarContent className={cn("pt-4 pb-2", collapsed ? "px-1.5" : "px-3")}>
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarNavItems items={mainNavItems} pathname={pathname} />
          </SidebarGroupContent>
        </SidebarGroup>

        {secondaryNavItems && (
          <>
            <SidebarSeparator className="mx-3 my-3 w-auto! bg-sidebar-border/70" />

            <SidebarGroup className="p-0">
              <SidebarGroupContent>
                <SidebarNavItems items={secondaryNavItems} pathname={pathname} />
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className={cn("pt-2 pb-4", collapsed ? "px-2" : "px-4")}>
        {!collapsed && (
          <p className="text-[12px] font-medium tracking-[0.01em] text-sidebar-foreground/50">
            {footerNote}
          </p>
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
