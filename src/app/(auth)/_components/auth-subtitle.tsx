import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function AuthSubtitle({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        "mt-2 text-[15px] leading-relaxed text-muted-foreground",
        className,
      )}
    >
      {children}
    </p>
  )
}
