export type Role = "employee" | "hr_admin";

export interface Company {
  id: string;
  name: string;
  address: string | null;
  workStartTime: string;
  workEndTime: string;
  lateToleranceMinutes: number | null;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  employeeId: string | null;
  companyId: string | null;
  companyName: string | null;
}

export interface AuthResponse {
  user: AuthUser;
}

export interface EmailVerificationChallenge {
  verificationId: string;
  email: string;
  expiresAt: string;
}

export type EmployeeStatus = "active" | "inactive";

export interface Employee {
  id: string;
  companyId: string;
  fullName: string;
  email: string;
  status: EmployeeStatus;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeSummary {
  total: number;
  active: number;
  inactive: number;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  workDate: string;
  checkInAt: string;
  photoUrl: string | null;
  photoMime: string;
  photoSize: number;
  note?: string | null;
  checkOutAt?: string | null;
  checkOutNote?: string | null;
  checkOutPhotoUrl?: string | null;
}

export type AttendanceCorrectionType = "clock_in" | "clock_out";

export type AttendanceCorrectionStatus = "pending" | "approved" | "rejected";

export interface AttendanceCorrection {
  id: string;
  employeeId: string;
  employeeName: string;
  workDate: string;
  time: string;
  type: AttendanceCorrectionType;
  reason: string;
  status: AttendanceCorrectionStatus;
  createdAt: string;
  decidedAt: string | null;
}

export interface AttendanceSummary {
  total: number;
  today: number;
}

export interface DailyAttendanceSummary {
  date: string;
  activeEmployees: number;
  present: number;
  late: number;
  onLeave: number;
  pendingLeave: number;
  notCheckedIn: number;
}

export type LeaveType = "cuti" | "izin" | "sakit";

export type LeaveDurationType = "day" | "hour";

export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: LeaveType;
  durationType: LeaveDurationType;
  status: LeaveStatus;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  reason: string;
  attachmentUrl: string | null;
  createdAt: string;
  decidedAt: string | null;
}

export interface LeaveSummary {
  pending: number;
  approved: number;
  rejected: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface EmployeesResponse extends Paginated<Employee> {
  summary: EmployeeSummary;
}

export interface AttendanceResponse extends Paginated<AttendanceRecord> {
  summary: AttendanceSummary;
}

export interface LeavesResponse extends Paginated<LeaveRequest> {
  summary: LeaveSummary;
}
