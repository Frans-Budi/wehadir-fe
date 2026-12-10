import { Spinner } from "@/components/ui/spinner"
import { Brand } from "./brand"

export function FullPageLoader({ label = "Memuat…" }: { label?: string }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-5">
      <Brand />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner className="size-4 text-primary" />
        <span>{label}</span>
      </div>
    </div>
  )
}
