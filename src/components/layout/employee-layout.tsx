"use client";

import type { ReactNode } from "react";
import { Brand } from "@/components/shared/brand";
import { AppHeader } from "./app-header";

export function EmployeeLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader label="Area karyawan" left={<Brand />} />
      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto w-full max-w-3xl">{children}</div>
      </main>
      <footer className="border-t px-4 py-5 text-center text-xs text-muted-foreground">
        Absensi WFH · Waktu dicatat server dalam zona Asia/Jakarta (WIB)
      </footer>
    </div>
  );
}
