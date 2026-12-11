"use client";

import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useIsCoarsePointer } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export function FieldInfo({
  children,
  label = "Penjelasan",
  className,
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  const isCoarsePointer = useIsCoarsePointer();

  const trigger = (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "relative inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors after:absolute after:-inset-2 hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <HugeiconsIcon icon={InformationCircleIcon} size={15} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );

  if (isCoarsePointer) {
    return (
      <Popover>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent
          align="start"
          sideOffset={6}
          aria-label={label}
          className="w-64 rounded-2xl p-3 text-xs leading-relaxed text-muted-foreground"
        >
          {children}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{trigger}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} className="max-w-64 text-pretty leading-relaxed">
        {children}
      </TooltipContent>
    </Tooltip>
  );
}
