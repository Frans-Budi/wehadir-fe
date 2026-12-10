import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { BrandMark } from "@/components/shared/brand-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";

const COPYRIGHT_YEAR = new Date().getFullYear();

function AuthWordmark({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5",
        tone === "light" ? "text-white" : "text-[#191c24] dark:text-foreground",
        className,
      )}
    >
      <BrandMark monochrome className="h-8 w-auto" />
      <span className="text-[19px] font-semibold tracking-tight">
        We<span className="text-brand-emerald">hadir</span>
      </span>
    </div>
  );
}

interface AuthShellProps {
  title: string;
  description: string;
  bullets: string[];
  children: ReactNode;
}

export function AuthShell({ title, description, bullets, children }: AuthShellProps) {
  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-[linear-gradient(155deg,#0a1b31_0%,#17365d_48%,#0e6b50_100%)] text-white lg:flex lg:flex-col">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-56 left-[38%] size-[40rem] rounded-full bg-white/6" />
          <div className="absolute -bottom-64 -left-36 size-[34rem] rounded-full bg-white/6" />
          <div className="absolute top-1/4 -right-40 size-[32rem] rounded-full bg-[#14b87a]/20 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(255,255,255,0.12),transparent_42%)]" />
        </div>

        <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
          <AuthWordmark />

          <div className="my-10 max-w-md">
            <h1 className="text-balance text-[2.1rem] leading-[1.15] font-bold tracking-[-0.02em] xl:text-[2.6rem]">
              {title}
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-white/85 xl:text-base">
              {description}
            </p>

            <ul className="mt-8 space-y-3.5">
              {bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-3 text-[15px] leading-snug text-white/90"
                >
                  <span className="mt-px flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                    <HugeiconsIcon icon={Tick02Icon} size={13} strokeWidth={2.4} />
                  </span>
                  {bullet}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-white/60">
            © {COPYRIGHT_YEAR} Wehadir. Semua hak dilindungi.
          </p>
        </div>
      </aside>

      <main className="relative flex min-h-svh items-center justify-center px-5 py-10 sm:px-8 lg:px-14 lg:py-12">
        <div className="absolute top-4 right-4 z-20">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-[475px]">
          <AuthWordmark tone="dark" className="mb-9 lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  );
}
