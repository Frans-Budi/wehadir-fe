export const WORK_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const DEFAULT_WORK_START_TIME = "09:00";
export const DEFAULT_WORK_END_TIME = "17:00";
export const LATE_TOLERANCE_MAX_MINUTES = 180;

export function isValidWorkTime(value: string): boolean {
  return WORK_TIME_PATTERN.test(value);
}

export function timeToMinutes(value: string): number {
  const [hour = "0", minute = "0"] = value.split(":");
  return Number(hour) * 60 + Number(minute);
}

export function minutesToTime(minutes: number): string {
  const normalized = ((Math.trunc(minutes) % 1440) + 1440) % 1440;
  const hour = String(Math.floor(normalized / 60)).padStart(2, "0");
  const minute = String(normalized % 60).padStart(2, "0");
  return `${hour}:${minute}`;
}

export function formatTimeLabel(value: string): string {
  return value.replace(":", ".");
}

export function formatMinutesLabel(minutes: number): string {
  return formatTimeLabel(minutesToTime(minutes));
}
