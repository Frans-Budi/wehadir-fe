import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function AuthFootnote({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        "mt-6 text-center text-[13px] leading-relaxed text-muted-foreground",
        className,
      )}
    >
      {children}
    </p>
  )
}
