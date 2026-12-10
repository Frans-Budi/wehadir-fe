export type Role = "employee" | "hr_admin"

export interface Company {
  id: string
  name: string
  address: string | null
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
  employeeCode: string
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
}

export interface AttendanceSummary {
  total: number
  today: number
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
