import { countInclusiveDays, formatWorkDateRangeLabel } from "@/lib/date";
import type { LeaveRequest, LeaveStatus, LeaveType } from "@/types/models";

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  cuti: "Cuti",
  izin: "Izin",
  sakit: "Sakit",
};

export const LEAVE_STATUS_LABELS: Record<LeaveStatus, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
};

function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

export function getLeaveDurationLabel(leave: LeaveRequest): string {
  if (leave.durationType === "hour" && leave.startTime && leave.endTime) {
    const minutes = timeToMinutes(leave.endTime) - timeToMinutes(leave.startTime);
    if (minutes > 0) {
      return minutes % 60 === 0 ? `${minutes / 60} jam` : `${minutes} menit`;
    }
  }

  const days = countInclusiveDays(leave.startDate, leave.endDate);
  return days === 1 ? "1 hari" : `${days} hari`;
}

export function getLeaveTimeLabel(leave: LeaveRequest): string | null {
  if (leave.durationType !== "hour" || !leave.startTime || !leave.endTime) {
    return null;
  }

  return `${leave.startTime.replace(":", ".")}–${leave.endTime.replace(":", ".")} WIB`;
}

export function getLeavePeriodLabel(leave: LeaveRequest): string {
  const range = formatWorkDateRangeLabel(leave.startDate, leave.endDate);
  const time = getLeaveTimeLabel(leave);
  return time ? `${range} · ${time}` : range;
}

export function getLeaveTypeLabel(type: LeaveType): string {
  return LEAVE_TYPE_LABELS[type] ?? type;
}
