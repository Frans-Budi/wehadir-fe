import { cn } from "@/lib/utils"
import { BrandMark } from "./brand-mark"

export function Brand({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-border dark:ring-white/15">
        <BrandMark className="h-5 w-auto" />
      </div>
      {!compact && (
        <div className="leading-none">
          <p className="text-sm font-semibold tracking-tight">Absensi WFH</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Kehadiran tim jarak jauh
          </p>
        </div>
      )}
    </div>
  )
}
