import { formatJakartaTime } from "@/lib/date";
import type { AttendanceCorrection, AttendanceRecord } from "@/types/models";

export interface AttendanceClockCell {
  label: string;
  corrected: boolean;
  reason?: string;
}

export interface AttendanceRow {
  key: string;
  employeeId: string;
  employeeName: string;
  checkIn: AttendanceClockCell | null;
  checkOut: AttendanceClockCell | null;
  detailId: string | null;
}

function cellMinutes(label: string): number {
  const [hours = "0", minutes = "0"] = label.split(":");
  return Number(hours) * 60 + Number(minutes);
}

function rowMinutes(row: AttendanceRow): number {
  const label = row.checkIn?.label ?? row.checkOut?.label;
  return label ? cellMinutes(label) : -1;
}

export function buildDailyAttendanceRows(
  records: AttendanceRecord[],
  approvedCorrections: AttendanceCorrection[],
): AttendanceRow[] {
  const rows = new Map<string, AttendanceRow>();

  for (const record of records) {
    rows.set(record.employeeId, {
      key: record.id,
      employeeId: record.employeeId,
      employeeName: record.employeeName,
      checkIn: record.checkInAt
        ? { label: formatJakartaTime(record.checkInAt), corrected: false }
        : null,
      checkOut: record.checkOutAt
        ? { label: formatJakartaTime(record.checkOutAt), corrected: false }
        : null,
      detailId: record.id,
    });
  }

  for (const correction of approvedCorrections) {
    const cell: AttendanceClockCell = {
      label: correction.time,
      corrected: true,
      reason: correction.reason,
    };
    const existing = rows.get(correction.employeeId);

    if (!existing) {
      rows.set(correction.employeeId, {
        key: correction.id,
        employeeId: correction.employeeId,
        employeeName: correction.employeeName,
        checkIn: correction.type === "clock_in" ? cell : null,
        checkOut: correction.type === "clock_out" ? cell : null,
        detailId: null,
      });
      continue;
    }

    if (correction.type === "clock_in" && !existing.checkIn) {
      existing.checkIn = cell;
    }
    if (correction.type === "clock_out" && !existing.checkOut) {
      existing.checkOut = cell;
    }
  }

  return [...rows.values()].sort(
    (a, b) => rowMinutes(b) - rowMinutes(a) || a.employeeName.localeCompare(b.employeeName, "id"),
  );
}
