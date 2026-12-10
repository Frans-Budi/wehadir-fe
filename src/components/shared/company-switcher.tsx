"use client";

import Link from "next/link";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Building06Icon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";

export function CompanySwitcher({ className }: { className?: string }) {
  const { user } = useAuth();
  const [selectedCompany, setSelectedCompany] = useState(
    () => user?.companyId ?? user?.companyName ?? "unknown",
  );

  if (!user) return null;

  const companyName = user.companyName;
  const companyValue = user.companyId ?? companyName ?? "unknown";
  const companyLabel = companyName ?? "Perusahaan belum diatur";
  const initial = (companyName ?? "?").trim().charAt(0).toUpperCase();
  const isHrAdmin = user.role === "hr_admin";

  if (!isHrAdmin) {
    return (
      <span
        className={cn(
          "inline-flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-border/70 bg-muted/60 px-2.5 md:w-auto md:max-w-none md:flex-none md:shrink-0",
          className,
        )}
      >
        <HugeiconsIcon
          icon={Building06Icon}
          strokeWidth={1.8}
          className="size-4 shrink-0 text-brand-emerald"
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 truncate text-sm font-medium md:max-w-40 md:flex-none lg:max-w-52">
          {companyLabel}
        </span>
      </span>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={`Perusahaan aktif: ${companyLabel}`}
          title={`Perusahaan aktif: ${companyLabel}`}
          className={cn(
            "h-9 min-w-0 flex-1 max-w-60 gap-2 rounded-full border-border/70 bg-muted/60 px-2.5 hover:bg-muted md:w-auto md:max-w-none md:flex-none",
            className,
          )}
        >
          <HugeiconsIcon
            icon={Building06Icon}
            strokeWidth={1.8}
            className="size-4 shrink-0 text-brand-emerald"
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1 truncate text-left text-sm font-medium md:max-w-40 md:flex-none lg:max-w-52">
            {companyLabel}
          </span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            className="size-3.5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" sideOffset={8} className="w-72">
        <DropdownMenuLabel className="px-2 py-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          Pilih perusahaan
        </DropdownMenuLabel>

        <DropdownMenuRadioGroup
          value={selectedCompany}
          onValueChange={setSelectedCompany}
        >
          <DropdownMenuRadioItem value={companyValue} className="gap-2.5 py-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[11px] font-semibold text-primary">
              {initial}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {companyLabel}
            </span>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild className="gap-2.5 py-2">
          <Link href="/admin/settings">
            <HugeiconsIcon icon={Settings01Icon} strokeWidth={1.8} />
            Kelola perusahaan
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
