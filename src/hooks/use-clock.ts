"use client";

import { useEffect, useState } from "react"

/**
 * Ticking clock for client-only display. Returns `null` before hydration so
 * server and client markup never disagree on the rendered time.
 */
export function useNow(intervalMs = 1000): Date | null {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())

    const timer = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])

  return now
}
