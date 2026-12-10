"use client";

import type { ReactNode } from "react"

export function AuthInlineAction({
  onClick,
  disabled = false,
  children,
}: {
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="font-semibold text-[#0d7d57] underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-brand-emerald/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 dark:text-[#5ee0a9]"
    >
      {children}
    </button>
  )
}
