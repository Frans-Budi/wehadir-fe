"use client";

import type { ReactNode } from "react"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { DemoModeBadge } from "@/components/shared/demo-mode-badge"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { UserMenu } from "@/components/shared/user-menu"
import { cn } from "@/lib/utils"

export function AppHeader({
  label,
  showSidebarTrigger = false,
  left,
}: {
  label: string
  showSidebarTrigger?: boolean
  left?: ReactNode
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur-md lg:px-6">
      {showSidebarTrigger ? <SidebarTrigger className="-ml-1" /> : left}
      {(showSidebarTrigger || left) && (
        <Separator
          orientation="vertical"
          className={cn("mx-1 h-6", left && "hidden lg:block")}
        />
      )}
      <p
        className={cn(
          "min-w-0 truncate text-sm font-medium text-muted-foreground",
          left && "hidden lg:block",
        )}
      >
        {label}
      </p>
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <DemoModeBadge />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}
