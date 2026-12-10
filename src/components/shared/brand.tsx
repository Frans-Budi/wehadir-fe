import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";

export function Brand({
  className,
  compact = false,
  size = "default",
  subtitle = "Kehadiran tim jarak jauh",
}: {
  className?: string;
  compact?: boolean;
  size?: "default" | "lg";
  subtitle?: string;
}) {
  const large = size === "lg";

  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden bg-[linear-gradient(145deg,#19335a_0%,#0e6b50_100%)] text-white ring-1 ring-white/10",
          "shadow-[0_8px_18px_-10px_rgba(25,51,90,0.85),0_2px_5px_rgba(25,51,90,0.16),inset_0_1px_0_rgba(255,255,255,0.18)]",
          large ? "size-10 rounded-[12px]" : "size-8 rounded-sm",
        )}
      >
        <BrandMark monochrome className={cn("w-auto", large ? "h-5" : "h-3")} />
      </div>
      {!compact && (
        <div className="min-w-0 leading-none">
          <p
            className={cn(
              "truncate leading-none font-semibold tracking-tight",
              large ? "text-[17px] tracking-[-0.02em]" : "text-sm",
            )}
          >
            We<span className="text-brand-emerald">hadir</span>
          </p>
          <p className="truncate text-[11px] leading-none text-muted-foreground">{subtitle}</p>
        </div>
      )}
    </div>
  );
}
