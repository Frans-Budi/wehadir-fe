import { Badge } from "@/components/ui/badge"
import { isMockMode } from "@/lib/env"

export function DemoModeBadge() {
  if (!isMockMode) return null

  return (
    <Badge
      variant="outline"
      className="hidden gap-1.5 border-warning/30 bg-warning/10 text-warning-foreground sm:inline-flex dark:text-warning"
      title="Data disimpan di browser. API asli belum terhubung."
    >
      <span className="size-1.5 rounded-full bg-warning" />
      Mode demo
    </Badge>
  )
}
