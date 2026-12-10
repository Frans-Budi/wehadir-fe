import { HugeiconsIcon } from "@hugeicons/react"
import { Image01Icon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"

export function AttendancePhoto({
  src,
  alt,
  className,
  fit = "cover",
}: {
  src: string | null | undefined
  alt: string
  className?: string
  fit?: "cover" | "contain"
}) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-muted text-muted-foreground",
          className,
        )}
        role="img"
        aria-label="Foto check-in tidak tersedia"
      >
        <HugeiconsIcon icon={Image01Icon} size={28} strokeWidth={1.6} />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cn(
        "bg-muted",
        fit === "cover" ? "object-cover" : "object-contain",
        className,
      )}
    />
  )
}
