"use client";

import type { ReactNode } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { CompanySwitcher } from "@/components/shared/company-switcher";
import { DemoModeBadge } from "@/components/shared/demo-mode-badge";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { UserMenu } from "@/components/shared/user-menu";

export function AppHeader({
  showSidebarTrigger = false,
  left,
}: {
  showSidebarTrigger?: boolean;
  left?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur-md lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 md:flex-none">
        {showSidebarTrigger ? (
          <SidebarTrigger className="-ml-1 shrink-0" />
        ) : (
          left
        )}
        <CompanySwitcher />
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <DemoModeBadge />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
