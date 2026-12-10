import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const toneClasses = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning-foreground dark:text-warning",
  muted: "bg-muted text-muted-foreground",
} as const

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
  className,
}: {
  label: string
  value: string | number
  hint?: string
  icon: IconSvgElement
  tone?: keyof typeof toneClasses
  className?: string
}) {
  return (
    <Card className={cn("gap-0 p-4 shadow-sm", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-tabular">
            {value}
          </p>
          {hint && (
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              {hint}
            </p>
          )}
        </div>
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl",
            toneClasses[tone],
          )}
        >
          <HugeiconsIcon icon={icon} size={18} strokeWidth={1.8} />
        </div>
      </div>
    </Card>
  )
}
