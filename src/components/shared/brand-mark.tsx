import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"

/**
 * The logo lives in `public/logo.svg`. Its artwork is centered inside a square
 * 680×680 canvas, so the transparent padding is cropped here to keep the mark
 * crisp at UI sizes (content bounds: 585×397).
 */
const MARK_ASPECT_RATIO = "585 / 397"
const MARK_ZOOM = "116.24%" // 680 / 585

const monochromeMask: CSSProperties = {
  WebkitMaskImage: "url('/logo.svg')",
  WebkitMaskPosition: "center",
  WebkitMaskRepeat: "no-repeat",
  WebkitMaskSize: `${MARK_ZOOM} auto`,
  maskImage: "url('/logo.svg')",
  maskPosition: "center",
  maskRepeat: "no-repeat",
  maskSize: `${MARK_ZOOM} auto`,
}

export function BrandMark({
  className,
  monochrome = false,
}: {
  className?: string
  monochrome?: boolean
}) {
  if (monochrome) {
    return (
      <span
        aria-hidden="true"
        style={{ ...monochromeMask, aspectRatio: MARK_ASPECT_RATIO }}
        className={cn("block shrink-0 bg-current", className)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      style={{ aspectRatio: MARK_ASPECT_RATIO }}
      className={cn("relative block shrink-0 overflow-hidden", className)}
    >
      <img
        src="/logo.svg"
        alt=""
        draggable={false}
        style={{ width: MARK_ZOOM }}
        className="absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2"
      />
    </span>
  )
}
