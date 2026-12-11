export type Role = "employee" | "hr_admin"

export interface Company {
  id: string
  name: string
  address: string | null
  /** "HH:mm" in Asia/Jakarta. */
  workStartTime: string
  /** "HH:mm" in Asia/Jakarta; must be after `workStartTime`. */
  workEndTime: string
  /** Extra minutes after `workStartTime` before a check-in is late; null = no tolerance. */
  lateToleranceMinutes: number | null
  createdAt: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
  employeeId: string | null
  employeeCode: string | null
  companyId: string | null
  companyName: string | null
}

export interface AuthResponse {
  user: AuthUser
}

export interface EmailVerificationChallenge {
  verificationId: string
  email: string
  expiresAt: string
  /**
   * Mock-only: the code is returned because the demo does not send email.
   * A real backend must never include the OTP in the response.
   */
  demoCode?: string
}

export type EmployeeStatus = "active" | "inactive"

export interface Employee {
  id: string
  companyId: string
  fullName: string
  email: string
  status: EmployeeStatus
  createdAt: string
  updatedAt: string
}

export interface EmployeeSummary {
  total: number
  active: number
  inactive: number
}

export interface AttendanceRecord {
  id: string
  employeeId: string
  employeeCode: string
  employeeName: string
  workDate: string
  checkInAt: string
  photoUrl: string | null
  photoMime: string
  photoSize: number
  /** Optional keterangan written by the employee during clock-in. */
  note?: string | null
  /** Clock-out side of the demo flow. Legacy records may not have it. */
  checkOutAt?: string | null
  checkOutNote?: string | null
  checkOutPhotoUrl?: string | null
}

/** Which clock the employee missed and wants to correct. */
export type AttendanceCorrectionType = "clock_in" | "clock_out"

export type AttendanceCorrectionStatus = "pending" | "approved" | "rejected"

export interface AttendanceCorrection {
  id: string
  employeeId: string
  employeeCode: string
  employeeName: string
  /** YYYY-MM-DD in Asia/Jakarta. */
  workDate: string
  /** "HH:mm" WIB asserted by the employee. */
  time: string
  type: AttendanceCorrectionType
  reason: string
  status: AttendanceCorrectionStatus
  createdAt: string
  decidedAt: string | null
}

export interface AttendanceSummary {
  total: number
  today: number
}

/**
 * Per-day rollup for the dashboard and the daily attendance screen.
 * `notCheckedIn` excludes employees covered by an approved or pending leave.
 */
export interface DailyAttendanceSummary {
  date: string
  activeEmployees: number
  present: number
  late: number
  onLeave: number
  pendingLeave: number
  notCheckedIn: number
}

export type LeaveType = "cuti" | "izin" | "sakit"

/** Full-day leave vs. a time-boxed leave on a single date. */
export type LeaveDurationType = "day" | "hour"

export type LeaveStatus = "pending" | "approved" | "rejected"

export interface LeaveRequest {
  id: string
  employeeId: string
  employeeCode: string
  employeeName: string
  type: LeaveType
  durationType: LeaveDurationType
  status: LeaveStatus
  /** Inclusive calendar range in Asia/Jakarta, format YYYY-MM-DD. */
  startDate: string
  endDate: string
  /** "HH:mm" when durationType is "hour"; null for full-day leave. */
  startTime: string | null
  endTime: string | null
  reason: string
  /** Mock-only data URL; a real backend stores a private object reference. */
  attachmentUrl: string | null
  createdAt: string
  decidedAt: string | null
}

export interface LeaveSummary {
  pending: number
  approved: number
  rejected: number
}

export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface EmployeesResponse extends Paginated<Employee> {
  summary: EmployeeSummary
}

export interface AttendanceResponse extends Paginated<AttendanceRecord> {
  summary: AttendanceSummary
}

export interface LeavesResponse extends Paginated<LeaveRequest> {
  summary: LeaveSummary
}
