"use client";

import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppHeader } from "./app-header";
import { EmployeeSidebar } from "./employee-sidebar";

export function EmployeeLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <EmployeeSidebar />
      <SidebarInset>
        <AppHeader showSidebarTrigger />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-3xl">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
