import { cn } from "@/lib/utils";
import { JAKARTA_TIME_ZONE, parseWorkDate } from "@/lib/date";

export function DateBadge({
  date,
  tone = "muted",
  className,
}: {
  date: string;
  tone?: "muted" | "primary";
  className?: string;
}) {
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    day: "numeric",
    month: "short",
  }).formatToParts(parseWorkDate(date));

  const day = parts.find((part) => part.type === "day")?.value ?? "—";
  const month = parts.find((part) => part.type === "month")?.value ?? "—";

  return (
    <div
      className={cn(
        "flex w-12 shrink-0 flex-col items-center justify-center rounded-lg py-2",
        tone === "primary" ? "bg-primary/10 text-primary" : "bg-muted text-foreground",
        className,
      )}
      aria-hidden="true"
    >
      <span className="text-lg font-semibold leading-none tracking-tight">{day}</span>
      <span className="mt-1 text-[10px] font-medium leading-none text-muted-foreground">
        {month}
      </span>
    </div>
  );
}
