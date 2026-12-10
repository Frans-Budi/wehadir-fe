"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const nextLabel = isDark ? "Mode terang" : "Mode gelap";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Aktifkan ${nextLabel.toLowerCase()}`}
      title={`Aktifkan ${nextLabel.toLowerCase()}`}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="relative"
    >
      <HugeiconsIcon
        icon={Sun03Icon}
        strokeWidth={1.8}
        className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
      />
      <HugeiconsIcon
        icon={Moon02Icon}
        strokeWidth={1.8}
        className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
      />
    </Button>
  );
}
