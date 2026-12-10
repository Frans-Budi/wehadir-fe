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
