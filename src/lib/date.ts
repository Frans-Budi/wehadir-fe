export const JAKARTA_TIME_ZONE = "Asia/Jakarta";

export function getJakartaDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getJakartaTodayLabel(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function parseWorkDate(workDate: string): Date {
  return new Date(`${workDate}T00:00:00+07:00`);
}

export function formatWorkDate(workDate: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parseWorkDate(workDate));
}

export function formatWorkDateShort(workDate: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parseWorkDate(workDate));
}

/**
 * Compact inclusive range label for card rows, e.g. "13–15 Des 2026",
 * "28 Jan – 2 Feb 2026", or a single short date when start equals end.
 */
export function formatWorkDateRangeLabel(
  startDate: string,
  endDate: string,
): string {
  if (startDate === endDate) return formatWorkDateShort(startDate);

  const parts = (date: string) =>
    new Intl.DateTimeFormat("id-ID", {
      timeZone: JAKARTA_TIME_ZONE,
      day: "numeric",
      month: "short",
      year: "numeric",
    })
      .formatToParts(parseWorkDate(date))
      .reduce<Record<string, string>>((acc, part) => {
        if (part.type !== "literal") acc[part.type] = part.value;
        return acc;
      }, {});

  const a = parts(startDate);
  const b = parts(endDate);

  if (a.year === b.year) {
    if (a.month === b.month) {
      return `${a.day}–${b.day} ${b.month} ${b.year}`;
    }
    return `${a.day} ${a.month} – ${b.day} ${b.month} ${b.year}`;
  }

  return `${a.day} ${a.month} ${a.year} – ${b.day} ${b.month} ${b.year}`;
}

export function formatJakartaTime(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: JAKARTA_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(isoDate));
}

export function formatJakartaTimeWithSeconds(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: JAKARTA_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(new Date(isoDate));
}

export function formatJakartaDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(isoDate));
}

export function formatJakartaDateShort(isoDate: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(isoDate));
}

export function getJakartaGreeting(date: Date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: JAKARTA_TIME_ZONE,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(date),
  );

  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export function isWorkDateToday(workDate: string): boolean {
  return workDate === getJakartaDateString();
}

/** Returns the last N weekdays (Mon–Fri) before today, newest first. */
export function getPreviousWorkdays(count: number, from: Date = new Date()): string[] {
  const dates: string[] = [];
  const cursor = new Date(from);

  while (dates.length < count) {
    cursor.setDate(cursor.getDate() - 1);
    const dateKey = getJakartaDateString(cursor);
    const weekday = new Intl.DateTimeFormat("en-US", {
      timeZone: JAKARTA_TIME_ZONE,
      weekday: "short",
    }).format(cursor);

    if (weekday !== "Sat" && weekday !== "Sun") dates.push(dateKey);
  }

  return dates;
}

/** Shifts a YYYY-MM-DD work date by whole calendar days (may cross weekends). */
export function addCalendarDays(workDate: string, days: number): string {
  const shifted = parseWorkDate(workDate).getTime() + days * 86_400_000;
  return getJakartaDateString(new Date(shifted));
}

/** Inclusive day count between two YYYY-MM-DD work dates. */
export function countInclusiveDays(startDate: string, endDate: string): number {
  const diff =
    parseWorkDate(endDate).getTime() - parseWorkDate(startDate).getTime();
  return Math.floor(diff / 86_400_000) + 1;
}

/** Current wall-clock time in Asia/Jakarta as "HH:mm". */
export function getJakartaClockTime(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: JAKARTA_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour}:${minute}`;
}

/** Current wall-clock seconds in Asia/Jakarta as "SS". */
export function getJakartaClockSeconds(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: JAKARTA_TIME_ZONE,
    second: "2-digit",
  }).format(date);
}

/** Today's weekday in Asia/Jakarta, e.g. "Kamis". */
export function getJakartaWeekdayLabel(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    weekday: "long",
  }).format(date);
}

/** Today's date in Asia/Jakarta without the weekday, e.g. "10 Desember 2026". */
export function getJakartaDateLabel(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
