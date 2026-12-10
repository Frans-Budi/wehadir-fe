import { countInclusiveDays } from "@/lib/date"
import type { LeaveRequest, LeaveStatus, LeaveType } from "@/types/models"

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  cuti: "Cuti",
  izin: "Izin",
  sakit: "Sakit",
}

export const LEAVE_STATUS_LABELS: Record<LeaveStatus, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
}

export function getLeaveDurationLabel(leave: LeaveRequest): string {
  const days = countInclusiveDays(leave.startDate, leave.endDate)
  return days === 1 ? "1 hari" : `${days} hari`
}

export function getLeaveTypeLabel(type: LeaveType): string {
  return LEAVE_TYPE_LABELS[type] ?? type
}
