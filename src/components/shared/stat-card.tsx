import Link from "next/link";
import type { Route } from "next";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const toneClasses = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning-foreground dark:text-warning",
  muted: "bg-muted text-muted-foreground",
} as const;

const valueClasses: Record<keyof typeof toneClasses, string> = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning-foreground dark:text-warning",
  muted: "text-foreground",
};

/** Label tint per tone so compact cards are distinguishable at a glance. */
const labelClasses: Record<keyof typeof toneClasses, string> = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning-foreground dark:text-warning",
  muted: "text-muted-foreground",
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
  href,
  compact = false,
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: IconSvgElement;
  tone?: keyof typeof toneClasses;
  href?: Route;
  compact?: boolean;
  className?: string;
}) {
  const body = (
    <>
      {!compact && icon && (
        <div className="flex items-start justify-between gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl",
              toneClasses[tone],
            )}
          >
            <HugeiconsIcon icon={icon} size={19} strokeWidth={1.8} />
          </div>
          {href && (
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={16}
              strokeWidth={2}
              className="mt-1 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          )}
        </div>
      )}
      <p
        className={cn(
          "font-semibold tracking-tight text-tabular",
          compact ? "text-2xl" : "mt-4 text-3xl",
          valueClasses[tone],
        )}
      >
        {value}
      </p>
      <p
        className={cn(
          "text-sm font-medium leading-snug",
          compact && labelClasses[tone],
          compact ? "mt-1" : "mt-1.5",
        )}
      >
        {label}
      </p>
      {hint && <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{hint}</p>}
    </>
  );

  const cardClassName = cn(
    "group/stat gap-0 p-4 shadow-sm",
    href && "transition-shadow group-hover:shadow-md",
    className,
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-[min(var(--radius-4xl),24px)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Card className={cardClassName}>{body}</Card>
      </Link>
    );
  }

  return <Card className={cardClassName}>{body}</Card>;
}
