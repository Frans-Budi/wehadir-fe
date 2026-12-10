"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Logout03Icon,
  Refresh01Icon,
  Settings01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isMockMode } from "@/lib/env";
import { resetDb } from "@/mocks/db";
import { cn, getInitials } from "@/lib/utils";

const avatarClassName =
  "bg-[linear-gradient(145deg,#19335a_0%,#0e6b50_100%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]";

export function UserMenu() {
  const { user, logout, logoutPending } = useAuth();

  if (!user) return null;

  const isHrAdmin = user.role === "hr_admin";
  const roleLabel = isHrAdmin ? "HR Admin" : "Karyawan";
  const initials = getInitials(user.name);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label={`Menu akun ${user.name}`}
          title={`Menu akun ${user.name}`}
          className="h-9 gap-2 rounded-full bg-muted/55 px-1.5 hover:bg-muted sm:pr-2.5"
        >
          <Avatar className="size-7">
            <AvatarFallback
              className={cn("text-[11px] font-semibold", avatarClassName)}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden min-w-0 max-w-32 truncate text-left text-sm leading-tight font-medium sm:block lg:max-w-40">
            {user.name}
          </span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            className="hidden size-3.5 shrink-0 text-muted-foreground sm:block"
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-72">
        <div className="flex items-center gap-3 px-2 py-2.5">
          <Avatar className="size-10">
            <AvatarFallback
              className={cn("text-xs font-semibold", avatarClassName)}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm leading-tight font-semibold">
              {user.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            <p className="mt-1 truncate text-[11px] text-muted-foreground">
              {user.companyName ?? "Tanpa perusahaan"}
              <span aria-hidden="true"> · </span>
              <span className="text-brand-emerald">{roleLabel}</span>
            </p>
          </div>
        </div>

        <DropdownMenuSeparator />

        {isHrAdmin ? (
          <>
            <DropdownMenuItem asChild className="gap-2.5 py-2">
              <Link href="/admin/profile">
                <HugeiconsIcon icon={UserCircleIcon} strokeWidth={1.8} />
                Profil Akun
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="gap-2.5 py-2">
              <Link href="/admin/settings">
                <HugeiconsIcon icon={Settings01Icon} strokeWidth={1.8} />
                Pengaturan
              </Link>
            </DropdownMenuItem>
          </>
        ) : (
          <DropdownMenuItem asChild className="gap-2.5 py-2">
            <Link href="/profile">
              <HugeiconsIcon icon={UserCircleIcon} strokeWidth={1.8} />
              Profil Akun
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          className="gap-2.5 py-2"
          disabled={logoutPending}
          onSelect={(event) => {
            event.preventDefault();
            logout();
          }}
        >
          {logoutPending ? (
            <Spinner className="size-4" />
          ) : (
            <HugeiconsIcon icon={Logout03Icon} strokeWidth={1.8} />
          )}
          Keluar
        </DropdownMenuItem>

        {isMockMode && (
          <>
            <DropdownMenuSeparator />

            <DropdownMenuItem
              variant="destructive"
              className="gap-2.5 py-2"
              onSelect={(event) => {
                event.preventDefault();
                resetDb();
                toast.info("Data demo direset. Memuat ulang halaman…");
                window.setTimeout(() => window.location.reload(), 600);
              }}
            >
              <HugeiconsIcon icon={Refresh01Icon} strokeWidth={1.8} />
              Reset data demo
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
