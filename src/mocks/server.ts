"use client";

import {
  compressPhotoToDataUrl,
  validatePhotoFile,
} from "@/features/attendance/lib/photo"
import {
  getAttendanceDayStatus,
  getClockInWindow,
  getClockOutWindow,
  getJakartaNowMinutes,
  getWorkPolicy,
} from "@/features/attendance/lib/status"
import { LEAVE_STATUS_LABELS } from "@/features/leaves/lib/labels"
import { ApiError } from "@/lib/api-error"
import { getJakartaDateString } from "@/lib/date"
import {
  DEFAULT_WORK_END_TIME,
  DEFAULT_WORK_START_TIME,
  LATE_TOLERANCE_MAX_MINUTES,
  formatMinutesLabel,
  isValidWorkTime,
  timeToMinutes,
} from "@/lib/work-time"
import { createUuid, sleep } from "@/lib/utils"
import type {
  AttendanceCorrection,
  AttendanceRecord,
  AttendanceResponse,
  AttendanceSummary,
  AuthResponse,
  Company,
  DailyAttendanceSummary,
  EmailVerificationChallenge,
  Employee,
  EmployeesResponse,
  EmployeeStatus,
  EmployeeSummary,
  LeaveRequest,
  LeavesResponse,
  LeaveSummary,
} from "@/types/models"
import {
  getDb,
  getMockSessionUserId,
  saveDb,
  setMockSessionUserId,
  toAuthUser,
  type MockDb,
  type MockUser,
  type PendingRegistration,
} from "./db"

const EMPLOYEE_PAGE_SIZE = 10
const ATTENDANCE_PAGE_SIZE = 10
const LEAVE_PAGE_SIZE = 10
const VERIFICATION_TTL_MS = 10 * 60 * 1000

interface EmployeeInput {
  fullName: string
  email: string
  status: EmployeeStatus
}

interface RegisterInput {
  companyName: string
  companyAddress: string | null
  name: string
  email: string
  password: string
}

function requireUser(db: MockDb): MockUser {
  const userId = getMockSessionUserId()
  const user = userId ? db.users.find((item) => item.id === userId) : undefined

  if (!user || !user.isActive) {
    setMockSessionUserId(null)
    throw new ApiError(
      401,
      "UNAUTHENTICATED",
      "Sesi Anda sudah berakhir. Silakan masuk kembali.",
    )
  }

  return user
}

function requireRole(user: MockUser, role: MockUser["role"]): void {
  if (user.role !== role) {
    throw new ApiError(
      403,
      "FORBIDDEN",
      "Anda tidak memiliki akses untuk tindakan ini.",
    )
  }
}

function readBody<T>(body: unknown): T {
  if (!body || typeof body !== "object") {
    throw new ApiError(400, "INVALID_BODY", "Data yang dikirim tidak valid.")
  }
  return body as T
}

function normalizeEmployeeInput(body: unknown): EmployeeInput {
  const input = readBody<Partial<EmployeeInput>>(body)
  const fullName = String(input.fullName ?? "").trim()
  const email = String(input.email ?? "").trim().toLowerCase()
  const status: EmployeeStatus = input.status === "inactive" ? "inactive" : "active"

  if (!fullName || !email) {
    throw new ApiError(400, "VALIDATION_ERROR", "Nama dan email wajib diisi.")
  }

  return { fullName, email, status }
}

function normalizeRegisterInput(body: unknown): RegisterInput {
  const input = readBody<{
    companyName?: string
    companyAddress?: string
    name?: string
    email?: string
    password?: string
  }>(body)

  const companyName = String(input.companyName ?? "").trim()
  const companyAddress = String(input.companyAddress ?? "").trim()
  const name = String(input.name ?? "").trim()
  const email = String(input.email ?? "").trim().toLowerCase()
  const password = String(input.password ?? "")

  if (!companyName || !name || !email || !password) {
    throw new ApiError(400, "VALIDATION_ERROR", "Semua kolom wajib diisi.")
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "INVALID_EMAIL", "Format email tidak valid.", {
      field: "email",
    })
  }

  if (password.length < 8) {
    throw new ApiError(
      400,
      "WEAK_PASSWORD",
      "Password minimal 8 karakter.",
      { field: "password" },
    )
  }

  return {
    companyName,
    companyAddress: companyAddress || null,
    name,
    email,
    password,
  }
}

function employeeSummary(employees: Employee[]): EmployeeSummary {
  const active = employees.filter((item) => item.status === "active").length
  return {
    total: employees.length,
    active,
    inactive: employees.length - active,
  }
}

function attendanceSummary(attendance: AttendanceRecord[]): AttendanceSummary {
  const today = getJakartaDateString()
  return {
    total: attendance.length,
    today: attendance.filter((item) => item.workDate === today).length,
  }
}

function paginate<T>(items: T[], page: number, pageSize: number) {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize

  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    pageSize,
    total,
    totalPages,
  }
}

function parsePage(value: string | null): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1
}

function handleLogin(db: MockDb, body: unknown): AuthResponse {
  const input = readBody<{ email?: string; password?: string }>(body)
  const email = String(input.email ?? "").trim().toLowerCase()
  const password = String(input.password ?? "")

  const user = db.users.find((item) => item.email.toLowerCase() === email)
  if (!user || user.password !== password) {
    throw new ApiError(
      401,
      "INVALID_CREDENTIALS",
      "Email atau password salah.",
    )
  }

  if (!user.isActive) {
    throw new ApiError(
      403,
      "ACCOUNT_INACTIVE",
      "Akun ini nonaktif. Hubungi HR untuk mengaktifkan kembali.",
    )
  }

  setMockSessionUserId(user.id)
  const company = db.companies.find((item) => item.id === user.companyId)
  return { user: toAuthUser(user, company) }
}

function createVerificationCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000))
}

function toVerificationChallenge(
  pending: PendingRegistration,
): EmailVerificationChallenge {
  return {
    verificationId: pending.id,
    email: pending.email,
    expiresAt: pending.expiresAt,
    demoCode: pending.code,
  }
}

function handleRegister(
  db: MockDb,
  body: unknown,
): EmailVerificationChallenge {
  const input = normalizeRegisterInput(body)

  const emailTaken =
    db.users.some((user) => user.email.toLowerCase() === input.email) ||
    db.employees.some((employee) => employee.email.toLowerCase() === input.email)

  if (emailTaken) {
    throw new ApiError(
      409,
      "EMAIL_EXISTS",
      "Email sudah terdaftar. Gunakan email lain atau masuk.",
      { field: "email" },
    )
  }

  const createdAt = new Date()
  const pending: PendingRegistration = {
    id: `ver_${createUuid()}`,
    companyName: input.companyName,
    companyAddress: input.companyAddress,
    name: input.name,
    email: input.email,
    password: input.password,
    code: createVerificationCode(),
    expiresAt: new Date(
      createdAt.getTime() + VERIFICATION_TTL_MS,
    ).toISOString(),
    createdAt: createdAt.toISOString(),
  }

  // Keep only the newest attempt for an email address.
  db.pendingRegistrations = db.pendingRegistrations.filter(
    (item) => item.email !== input.email,
  )
  db.pendingRegistrations.push(pending)
  saveDb(db)

  return toVerificationChallenge(pending)
}

function handleVerifyEmail(db: MockDb, body: unknown): AuthResponse {
  const input = readBody<{ verificationId?: string; code?: string }>(body)
  const verificationId = String(input.verificationId ?? "")
  const code = String(input.code ?? "").trim()
  const index = db.pendingRegistrations.findIndex(
    (item) => item.id === verificationId,
  )
  const pending = db.pendingRegistrations[index]

  if (!pending) {
    throw new ApiError(
      404,
      "VERIFICATION_NOT_FOUND",
      "Sesi verifikasi tidak ditemukan. Silakan daftar ulang.",
    )
  }

  if (new Date(pending.expiresAt).getTime() < Date.now()) {
    db.pendingRegistrations.splice(index, 1)
    saveDb(db)
    throw new ApiError(
      410,
      "CODE_EXPIRED",
      "Kode verifikasi sudah kedaluwarsa. Kirim ulang kode.",
    )
  }

  if (!/^\d{4}$/.test(code) || pending.code !== code) {
    throw new ApiError(400, "INVALID_CODE", "Kode verifikasi salah.", {
      field: "code",
    })
  }

  const emailTaken =
    db.users.some((user) => user.email.toLowerCase() === pending.email) ||
    db.employees.some(
      (employee) => employee.email.toLowerCase() === pending.email,
    )

  if (emailTaken) {
    db.pendingRegistrations.splice(index, 1)
    saveDb(db)
    throw new ApiError(
      409,
      "EMAIL_EXISTS",
      "Email sudah terdaftar. Gunakan email lain atau masuk.",
      { field: "email" },
    )
  }

  const timestamp = new Date().toISOString()
  const companyId = `cmp_${createUuid()}`

  db.companies.push({
    id: companyId,
    name: pending.companyName,
    address: pending.companyAddress,
    workStartTime: DEFAULT_WORK_START_TIME,
    workEndTime: DEFAULT_WORK_END_TIME,
    lateToleranceMinutes: null,
    createdAt: timestamp,
  })

  const user: MockUser = {
    id: `usr_${createUuid()}`,
    companyId,
    name: pending.name,
    email: pending.email,
    password: pending.password,
    role: "hr_admin",
    employeeId: null,
    employeeCode: null,
    isActive: true,
  }

  db.users.push(user)
  db.pendingRegistrations.splice(index, 1)
  saveDb(db)
  setMockSessionUserId(user.id)

  const company = db.companies.find((item) => item.id === companyId)
  return { user: toAuthUser(user, company) }
}

function handleResendVerification(
  db: MockDb,
  body: unknown,
): EmailVerificationChallenge {
  const input = readBody<{ verificationId?: string }>(body)
  const pending = db.pendingRegistrations.find(
    (item) => item.id === String(input.verificationId ?? ""),
  )

  if (!pending) {
    throw new ApiError(
      404,
      "VERIFICATION_NOT_FOUND",
      "Sesi verifikasi tidak ditemukan. Silakan daftar ulang.",
    )
  }

  pending.code = createVerificationCode()
  pending.expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS).toISOString()
  saveDb(db)

  return toVerificationChallenge(pending)
}

function handleMe(db: MockDb): AuthResponse | null {
  const userId = getMockSessionUserId()
  const user = userId ? db.users.find((item) => item.id === userId) : null

  if (!user || !user.isActive) {
    if (userId) setMockSessionUserId(null)
    return null
  }

  const company = db.companies.find((item) => item.id === user.companyId)
  return { user: toAuthUser(user, company) }
}

function companyEmployees(db: MockDb, user: MockUser): Employee[] {
  return db.employees.filter((employee) => employee.companyId === user.companyId)
}

function companyAttendance(db: MockDb, user: MockUser): AttendanceRecord[] {
  const employeeIds = new Set(
    companyEmployees(db, user).map((employee) => employee.id),
  )
  return db.attendance.filter((record) => employeeIds.has(record.employeeId))
}

function handleEmployeesGet(
  db: MockDb,
  user: MockUser,
  url: URL,
): EmployeesResponse {
  const query = (url.searchParams.get("query") ?? "").trim().toLowerCase()
  const status = url.searchParams.get("status")
  const page = parsePage(url.searchParams.get("page"))
  const employees = companyEmployees(db, user)

  const filtered = employees
    .filter((employee) => {
      const matchesQuery =
        !query ||
        employee.fullName.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query)
      const matchesStatus = !status || status === "all" || employee.status === status
      return matchesQuery && matchesStatus
    })
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "id"))

  return {
    ...paginate(filtered, page, EMPLOYEE_PAGE_SIZE),
    summary: employeeSummary(employees),
  }
}

function handleEmployeeCreate(
  db: MockDb,
  user: MockUser,
  body: unknown,
): Employee {
  const input = normalizeEmployeeInput(body)

  if (
    db.employees.some(
      (item) =>
        item.companyId === user.companyId &&
        item.email.toLowerCase() === input.email,
    )
  ) {
    throw new ApiError(409, "EMPLOYEE_EMAIL_EXISTS", "Email sudah digunakan.", {
      field: "email",
    })
  }

  const timestamp = new Date().toISOString()
  const employee: Employee = {
    id: `emp_${createUuid()}`,
    companyId: user.companyId,
    ...input,
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  db.employees.push(employee)
  saveDb(db)
  return employee
}

function handleEmployeeUpdate(
  db: MockDb,
  user: MockUser,
  employeeId: string,
  body: unknown,
): Employee {
  const index = db.employees.findIndex(
    (item) => item.id === employeeId && item.companyId === user.companyId,
  )
  const existing = db.employees[index]

  if (!existing) {
    throw new ApiError(404, "EMPLOYEE_NOT_FOUND", "Karyawan tidak ditemukan.")
  }

  const input = normalizeEmployeeInput(body)

  if (
    db.employees.some(
      (item) =>
        item.companyId === user.companyId &&
        item.id !== employeeId &&
        item.email.toLowerCase() === input.email,
    )
  ) {
    throw new ApiError(409, "EMPLOYEE_EMAIL_EXISTS", "Email sudah digunakan.", {
      field: "email",
    })
  }

  const updated: Employee = {
    ...existing,
    ...input,
    updatedAt: new Date().toISOString(),
  }

  db.employees[index] = updated

  const linkedUser = db.users.find(
    (item) => item.employeeId === employeeId && item.companyId === user.companyId,
  )
  if (linkedUser) {
    linkedUser.name = updated.fullName
    linkedUser.email = updated.email
    linkedUser.isActive = updated.status === "active"
  }

  saveDb(db)
  return updated
}

function handleEmployeeDelete(
  db: MockDb,
  user: MockUser,
  employeeId: string,
): Employee {
  const index = db.employees.findIndex(
    (item) => item.id === employeeId && item.companyId === user.companyId,
  )
  const existing = db.employees[index]

  if (!existing) {
    throw new ApiError(404, "EMPLOYEE_NOT_FOUND", "Karyawan tidak ditemukan.")
  }

  // Permanent removal: drop the linked login account and everything the
  // employee authored so no orphan records stay behind.
  db.employees.splice(index, 1)
  db.users = db.users.filter(
    (item) => !(item.employeeId === employeeId && item.companyId === user.companyId),
  )
  db.attendance = db.attendance.filter((item) => item.employeeId !== employeeId)
  db.leaves = db.leaves.filter((item) => item.employeeId !== employeeId)
  db.corrections = db.corrections.filter((item) => item.employeeId !== employeeId)

  saveDb(db)
  return existing
}

async function handleCheckIn(db: MockDb, user: MockUser, body: unknown): Promise<AttendanceRecord> {
  requireRole(user, "employee")

  if (!(body instanceof FormData)) {
    throw new ApiError(400, "INVALID_BODY", "Foto clock in tidak ditemukan.")
  }

  const photo = body.get("photo")
  if (!(photo instanceof File)) {
    throw new ApiError(400, "PHOTO_REQUIRED", "Pilih foto clock in terlebih dahulu.")
  }

  const validationError = validatePhotoFile(photo)
  if (validationError) {
    throw new ApiError(400, "INVALID_PHOTO", validationError)
  }

  if (!user.employeeId) {
    throw new ApiError(403, "EMPLOYEE_PROFILE_MISSING", "Akun ini tidak terhubung ke data karyawan.")
  }

  const workDate = getJakartaDateString()
  const duplicate = db.attendance.find(
    (item) => item.employeeId === user.employeeId && item.workDate === workDate,
  )

  if (duplicate) {
    throw new ApiError(
      409,
      "ATTENDANCE_ALREADY_EXISTS",
      "Anda sudah clock in hari ini. Satu clock in per hari kerja.",
      { workDate },
    )
  }

  const employee = db.employees.find((item) => item.id === user.employeeId)
  if (!employee || employee.status !== "active") {
    throw new ApiError(403, "EMPLOYEE_INACTIVE", "Akun karyawan tidak aktif.")
  }

  const company = db.companies.find((item) => item.id === user.companyId)
  const checkInWindow = getClockInWindow(getWorkPolicy(company))
  const nowMinutes = getJakartaNowMinutes()

  if (nowMinutes < checkInWindow.opensAt) {
    throw new ApiError(
      400,
      "CLOCK_IN_TOO_EARLY",
      `Clock in baru dibuka pukul ${formatMinutesLabel(checkInWindow.opensAt)} WIB.`,
      { opensAt: checkInWindow.opensAt },
    )
  }

  const note = String(body.get("note") ?? "").trim()

  const photoUrl = await compressPhotoToDataUrl(photo)
  const photoSize = Math.round((photoUrl.length * 3) / 4)
  const record: AttendanceRecord = {
    id: `att_${createUuid()}`,
    employeeId: employee.id,
    employeeCode: employee.id,
    employeeName: employee.fullName,
    workDate,
    checkInAt: new Date().toISOString(),
    photoUrl,
    photoMime: "image/jpeg",
    photoSize,
    note: note || null,
  }

  db.attendance.push(record)
  saveDb(db)
  return record
}

async function handleCheckOut(db: MockDb, user: MockUser, body: unknown): Promise<AttendanceRecord> {
  requireRole(user, "employee")

  if (!(body instanceof FormData)) {
    throw new ApiError(400, "INVALID_BODY", "Foto clock out tidak ditemukan.")
  }

  const photo = body.get("photo")
  if (!(photo instanceof File)) {
    throw new ApiError(400, "PHOTO_REQUIRED", "Pilih foto clock out terlebih dahulu.")
  }

  const validationError = validatePhotoFile(photo)
  if (validationError) {
    throw new ApiError(400, "INVALID_PHOTO", validationError)
  }

  if (!user.employeeId) {
    throw new ApiError(403, "EMPLOYEE_PROFILE_MISSING", "Akun ini tidak terhubung ke data karyawan.")
  }

  const employee = db.employees.find((item) => item.id === user.employeeId)
  if (!employee || employee.status !== "active") {
    throw new ApiError(403, "EMPLOYEE_INACTIVE", "Akun karyawan tidak aktif.")
  }

  const workDate = getJakartaDateString()
  const record = db.attendance.find(
    (item) => item.employeeId === user.employeeId && item.workDate === workDate,
  )

  if (!record) {
    throw new ApiError(
      400,
      "CHECK_IN_REQUIRED",
      "Anda belum clock in hari ini. Clock in dulu sebelum clock out.",
      { workDate },
    )
  }

  if (record.checkOutAt) {
    throw new ApiError(
      409,
      "CHECK_OUT_ALREADY_EXISTS",
      "Anda sudah clock out hari ini.",
      { workDate },
    )
  }

  const company = db.companies.find((item) => item.id === user.companyId)
  const clockOutWindow = getClockOutWindow(getWorkPolicy(company))
  const nowMinutes = getJakartaNowMinutes()

  if (nowMinutes < clockOutWindow.opensAt) {
    throw new ApiError(
      400,
      "CLOCK_OUT_TOO_EARLY",
      `Clock out baru dapat dilakukan mulai pukul ${formatMinutesLabel(clockOutWindow.opensAt)} WIB.`,
      { opensAt: clockOutWindow.opensAt },
    )
  }

  if (nowMinutes > clockOutWindow.closesAt) {
    throw new ApiError(
      400,
      "CLOCK_OUT_TOO_LATE",
      `Batas clock out pukul ${formatMinutesLabel(clockOutWindow.closesAt)} WIB sudah terlewat. Ajukan Lupa Absen bila perlu.`,
      { closesAt: clockOutWindow.closesAt },
    )
  }

  const note = String(body.get("note") ?? "").trim()
  const photoUrl = await compressPhotoToDataUrl(photo)

  const updated: AttendanceRecord = {
    ...record,
    checkOutAt: new Date().toISOString(),
    checkOutNote: note || null,
    checkOutPhotoUrl: photoUrl,
  }

  db.attendance[db.attendance.indexOf(record)] = updated
  saveDb(db)
  return updated
}

function handleMyAttendance(db: MockDb, user: MockUser, url: URL): AttendanceRecord | null {
  requireRole(user, "employee")
  const date = url.searchParams.get("date") ?? getJakartaDateString()

  return (
    db.attendance.find(
      (item) => item.employeeId === user.employeeId && item.workDate === date,
    ) ?? null
  )
}

function handleAttendanceList(
  db: MockDb,
  user: MockUser,
  url: URL,
): AttendanceResponse {
  const date = url.searchParams.get("date") ?? ""
  const employeeId = url.searchParams.get("employeeId") ?? ""
  const query = (url.searchParams.get("query") ?? "").trim().toLowerCase()
  const page = parsePage(url.searchParams.get("page"))
  const attendance = companyAttendance(db, user)

  const filtered = attendance
    .filter((record) => {
      const matchesDate = !date || record.workDate === date
      const matchesEmployee = !employeeId || record.employeeId === employeeId
      const matchesQuery =
        !query ||
        record.employeeName.toLowerCase().includes(query) ||
        record.employeeCode.toLowerCase().includes(query)
      return matchesDate && matchesEmployee && matchesQuery
    })
    .sort((a, b) => b.checkInAt.localeCompare(a.checkInAt))

  return {
    ...paginate(filtered, page, ATTENDANCE_PAGE_SIZE),
    summary: attendanceSummary(attendance),
  }
}

function companyLeaves(db: MockDb, user: MockUser): LeaveRequest[] {
  const employeeIds = new Set(
    companyEmployees(db, user).map((employee) => employee.id),
  )
  return db.leaves.filter((leave) => employeeIds.has(leave.employeeId))
}

/** Leave ranges are inclusive calendar dates in Asia/Jakarta. */
function leaveOverlapsDate(leave: LeaveRequest, date: string): boolean {
  return leave.startDate <= date && date <= leave.endDate
}

function handleDailySummary(
  db: MockDb,
  user: MockUser,
  url: URL,
): DailyAttendanceSummary {
  const date = url.searchParams.get("date") ?? getJakartaDateString()

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new ApiError(400, "INVALID_DATE", "Format tanggal tidak valid.")
  }

  const activeEmployees = companyEmployees(db, user).filter(
    (employee) => employee.status === "active",
  )
  const records = companyAttendance(db, user).filter(
    (record) => record.workDate === date,
  )

  const company = db.companies.find((item) => item.id === user.companyId)

  let present = 0
  let late = 0
  for (const record of records) {
    if (getAttendanceDayStatus(record, company) === "late") late += 1
    else present += 1
  }

  const activeIds = new Set(activeEmployees.map((employee) => employee.id))
  const onLeave = companyLeaves(db, user).filter(
    (leave) =>
      leave.status === "approved" &&
      activeIds.has(leave.employeeId) &&
      leaveOverlapsDate(leave, date),
  ).length
  const pendingLeave = companyLeaves(db, user).filter(
    (leave) =>
      leave.status === "pending" &&
      activeIds.has(leave.employeeId) &&
      leaveOverlapsDate(leave, date),
  ).length

  return {
    date,
    activeEmployees: activeEmployees.length,
    present,
    late,
    onLeave,
    pendingLeave,
    notCheckedIn: Math.max(
      0,
      activeEmployees.length - present - late - onLeave - pendingLeave,
    ),
  }
}

function handleLeavesList(db: MockDb, user: MockUser, url: URL): LeavesResponse {
  const status = url.searchParams.get("status") ?? "all"
  const page = parsePage(url.searchParams.get("page"))

  // Employees only ever see their own submissions; HR sees the whole company.
  const leaves =
    user.role === "employee"
      ? db.leaves.filter((leave) => leave.employeeId === user.employeeId)
      : companyLeaves(db, user)

  const filtered = leaves
    .filter((leave) => status === "all" || leave.status === status)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const summary: LeaveSummary = {
    pending: leaves.filter((leave) => leave.status === "pending").length,
    approved: leaves.filter((leave) => leave.status === "approved").length,
    rejected: leaves.filter((leave) => leave.status === "rejected").length,
  }

  return {
    ...paginate(filtered, page, LEAVE_PAGE_SIZE),
    summary,
  }
}

function handleLeaveGet(
  db: MockDb,
  user: MockUser,
  leaveId: string,
): LeaveRequest {
  // Employees can only open their own submissions; HR sees the whole company.
  const leave =
    user.role === "employee"
      ? db.leaves.find(
          (item) => item.id === leaveId && item.employeeId === user.employeeId,
        )
      : companyLeaves(db, user).find((item) => item.id === leaveId)

  if (!leave) {
    throw new ApiError(
      404,
      "LEAVE_NOT_FOUND",
      "Pengajuan cuti tidak ditemukan.",
    )
  }

  return leave
}

function handleLeaveCreate(db: MockDb, user: MockUser, body: unknown): LeaveRequest {
  requireRole(user, "employee")

  const input = readBody<{
    type?: string
    durationType?: string
    startDate?: string
    endDate?: string
    startTime?: string
    endTime?: string
    reason?: string
    attachmentUrl?: string | null
  }>(body)
  const type = String(input.type ?? "").trim() as LeaveRequest["type"]
  const durationType = input.durationType === "hour" ? "hour" : "day"
  const startDate = String(input.startDate ?? "").trim()
  const endDate =
    durationType === "hour" ? startDate : String(input.endDate ?? "").trim()
  const startTime = String(input.startTime ?? "").trim()
  const endTime = String(input.endTime ?? "").trim()
  const reason = String(input.reason ?? "").trim()
  const attachmentUrl =
    typeof input.attachmentUrl === "string" && input.attachmentUrl
      ? input.attachmentUrl
      : null

  if (
    (type !== "cuti" && type !== "izin" && type !== "sakit") ||
    !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(endDate) ||
    reason.length < 10 ||
    reason.length > 300
  ) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Lengkapi jenis, tanggal, dan alasan pengajuan.",
    )
  }

  if (durationType === "hour") {
    if (!/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime)) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Lengkapi waktu mulai dan waktu selesai.",
        { field: "startTime" },
      )
    }

    if (endTime <= startTime) {
      throw new ApiError(
        400,
        "INVALID_TIME_RANGE",
        "Waktu selesai harus setelah waktu mulai.",
        { field: "endTime" },
      )
    }
  }

  if (endDate < startDate) {
    throw new ApiError(
      400,
      "INVALID_DATE_RANGE",
      "Tanggal selesai tidak boleh sebelum tanggal mulai.",
      { field: "endDate" },
    )
  }

  if (startDate < getJakartaDateString()) {
    throw new ApiError(
      400,
      "INVALID_DATE",
      "Pengajuan tidak dapat dibuat untuk tanggal yang sudah lewat.",
      { field: "startDate" },
    )
  }

  if (attachmentUrl && !attachmentUrl.startsWith("data:image/")) {
    throw new ApiError(
      400,
      "INVALID_ATTACHMENT",
      "Dokumen pendukung harus berupa gambar.",
    )
  }

  if (attachmentUrl && attachmentUrl.length > 3_000_000) {
    throw new ApiError(
      400,
      "ATTACHMENT_TOO_LARGE",
      "Ukuran dokumen pendukung maksimal 5 MB.",
    )
  }

  if (!user.employeeId) {
    throw new ApiError(
      403,
      "EMPLOYEE_PROFILE_MISSING",
      "Akun ini tidak terhubung ke data karyawan.",
    )
  }

  const employee = db.employees.find((item) => item.id === user.employeeId)
  if (!employee || employee.status !== "active") {
    throw new ApiError(403, "EMPLOYEE_INACTIVE", "Akun karyawan tidak aktif.")
  }

  // Block overlapping pending/approved requests for the same employee.
  const overlap = db.leaves.find(
    (leave) =>
      leave.employeeId === user.employeeId &&
      (leave.status === "pending" || leave.status === "approved") &&
      leave.startDate <= endDate &&
      startDate <= leave.endDate,
  )
  if (overlap) {
    throw new ApiError(
      409,
      "LEAVE_OVERLAPS",
      `Anda sudah memiliki pengajuan ${LEAVE_STATUS_LABELS[overlap.status].toLowerCase()} pada rentang tanggal tersebut.`,
    )
  }

  const leave: LeaveRequest = {
    id: `lv_${createUuid()}`,
    employeeId: employee.id,
    employeeCode: employee.id,
    employeeName: employee.fullName,
    type,
    durationType,
    status: "pending",
    startDate,
    endDate,
    startTime: durationType === "hour" ? startTime : null,
    endTime: durationType === "hour" ? endTime : null,
    reason,
    attachmentUrl,
    createdAt: new Date().toISOString(),
    decidedAt: null,
  }

  db.leaves.push(leave)
  saveDb(db)
  return leave
}

function handleCorrectionCreate(
  db: MockDb,
  user: MockUser,
  body: unknown,
): AttendanceCorrection {
  requireRole(user, "employee")

  const input = readBody<{
    workDate?: string
    time?: string
    type?: string
    reason?: string
  }>(body)
  const workDate = String(input.workDate ?? "").trim()
  const time = String(input.time ?? "").trim()
  const type = String(input.type ?? "").trim() as AttendanceCorrection["type"]
  const reason = String(input.reason ?? "").trim()

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(workDate) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    (type !== "clock_in" && type !== "clock_out") ||
    reason.length < 10 ||
    reason.length > 300
  ) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Lengkapi tanggal, waktu, tipe absen, dan alasan pengajuan.",
    )
  }

  if (workDate > getJakartaDateString()) {
    throw new ApiError(
      400,
      "INVALID_DATE",
      "Pengajuan lupa absen hanya untuk tanggal hari ini atau sebelumnya.",
      { field: "workDate" },
    )
  }

  if (!user.employeeId) {
    throw new ApiError(
      403,
      "EMPLOYEE_PROFILE_MISSING",
      "Akun ini tidak terhubung ke data karyawan.",
    )
  }

  const employee = db.employees.find((item) => item.id === user.employeeId)
  if (!employee || employee.status !== "active") {
    throw new ApiError(403, "EMPLOYEE_INACTIVE", "Akun karyawan tidak aktif.")
  }

  // One pending correction per missed clock keeps the queue clean.
  const duplicate = db.corrections.find(
    (item) =>
      item.employeeId === user.employeeId &&
      item.workDate === workDate &&
      item.type === type &&
      item.status === "pending",
  )
  if (duplicate) {
    throw new ApiError(
      409,
      "CORRECTION_ALREADY_EXISTS",
      `Pengajuan lupa absen ${type === "clock_in" ? "masuk" : "keluar"} untuk tanggal tersebut masih menunggu persetujuan.`,
    )
  }

  const correction: AttendanceCorrection = {
    id: `cor_${createUuid()}`,
    employeeId: employee.id,
    employeeCode: employee.id,
    employeeName: employee.fullName,
    workDate,
    time,
    type,
    reason,
    status: "pending",
    createdAt: new Date().toISOString(),
    decidedAt: null,
  }

  db.corrections.push(correction)
  saveDb(db)
  return correction
}

function handleMyCorrections(db: MockDb, user: MockUser): { items: AttendanceCorrection[] } {
  requireRole(user, "employee")

  const items = db.corrections
    .filter((item) => item.employeeId === user.employeeId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return { items }
}

/** The employee's own attendance history, newest work date first. */
function handleMyAttendanceHistory(db: MockDb, user: MockUser): { items: AttendanceRecord[] } {
  requireRole(user, "employee")

  const items = db.attendance
    .filter((item) => item.employeeId === user.employeeId)
    .sort((a, b) => b.workDate.localeCompare(a.workDate))

  return { items }
}

function handleLeaveDecide(
  db: MockDb,
  user: MockUser,
  leaveId: string,
  body: unknown,
): LeaveRequest {
  requireRole(user, "hr_admin")

  const input = readBody<{ status?: string }>(body)
  const status = String(input.status ?? "")

  if (status !== "approved" && status !== "rejected") {
    throw new ApiError(400, "VALIDATION_ERROR", "Status keputusan tidak valid.")
  }

  const employeeIds = new Set(
    companyEmployees(db, user).map((employee) => employee.id),
  )
  const index = db.leaves.findIndex(
    (leave) => leave.id === leaveId && employeeIds.has(leave.employeeId),
  )
  const leave = db.leaves[index]

  if (!leave) {
    throw new ApiError(
      404,
      "LEAVE_NOT_FOUND",
      "Pengajuan cuti tidak ditemukan.",
    )
  }

  if (leave.status !== "pending") {
    throw new ApiError(
      409,
      "LEAVE_ALREADY_DECIDED",
      "Pengajuan ini sudah diputuskan sebelumnya.",
    )
  }

  const updated: LeaveRequest = {
    ...leave,
    status: status as LeaveRequest["status"],
    decidedAt: new Date().toISOString(),
  }

  db.leaves[index] = updated
  saveDb(db)
  return updated
}

function handleCompanyGet(db: MockDb, user: MockUser): Company {
  const company = db.companies.find((item) => item.id === user.companyId)
  if (!company) {
    throw new ApiError(
      404,
      "COMPANY_NOT_FOUND",
      "Data perusahaan tidak ditemukan.",
    )
  }

  return company
}

function handleCompanyUpdate(db: MockDb, user: MockUser, body: unknown): Company {
  requireRole(user, "hr_admin")

  const input = readBody<{
    name?: string
    address?: string
    workStartTime?: string
    workEndTime?: string
    lateToleranceMinutes?: number | string | null
  }>(body)

  const index = db.companies.findIndex((item) => item.id === user.companyId)
  const current = db.companies[index]

  if (!current) {
    throw new ApiError(
      404,
      "COMPANY_NOT_FOUND",
      "Data perusahaan tidak ditemukan.",
    )
  }

  let name = current.name
  let address = current.address
  let workStartTime = current.workStartTime ?? DEFAULT_WORK_START_TIME
  let workEndTime = current.workEndTime ?? DEFAULT_WORK_END_TIME
  let lateToleranceMinutes = current.lateToleranceMinutes ?? null

  if (input.name !== undefined) {
    name = String(input.name ?? "").trim()
    if (!name) {
      throw new ApiError(400, "VALIDATION_ERROR", "Nama perusahaan wajib diisi.", {
        field: "name",
      })
    }
    if (name.length > 120) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Nama perusahaan maksimal 120 karakter.",
        { field: "name" },
      )
    }
  }

  if (input.address !== undefined) {
    address = String(input.address ?? "").trim() || null
    if (address && address.length > 400) {
      throw new ApiError(400, "VALIDATION_ERROR", "Alamat maksimal 400 karakter.", {
        field: "address",
      })
    }
  }

  if (input.workStartTime !== undefined) {
    const value = String(input.workStartTime ?? "").trim()
    if (!isValidWorkTime(value)) {
      throw new ApiError(400, "VALIDATION_ERROR", "Jam masuk tidak valid.", {
        field: "workStartTime",
      })
    }
    workStartTime = value
  }

  if (input.workEndTime !== undefined) {
    const value = String(input.workEndTime ?? "").trim()
    if (!isValidWorkTime(value)) {
      throw new ApiError(400, "VALIDATION_ERROR", "Jam keluar tidak valid.", {
        field: "workEndTime",
      })
    }
    workEndTime = value
  }

  if (timeToMinutes(workEndTime) <= timeToMinutes(workStartTime)) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Jam keluar harus setelah jam masuk.",
      { field: "workEndTime" },
    )
  }

  if (input.lateToleranceMinutes !== undefined) {
    if (input.lateToleranceMinutes === null || input.lateToleranceMinutes === "") {
      lateToleranceMinutes = null
    } else {
      const value = Number(input.lateToleranceMinutes)
      if (
        !Number.isInteger(value) ||
        value < 0 ||
        value > LATE_TOLERANCE_MAX_MINUTES
      ) {
        throw new ApiError(
          400,
          "VALIDATION_ERROR",
          `Toleransi terlambat harus 0–${LATE_TOLERANCE_MAX_MINUTES} menit.`,
          { field: "lateToleranceMinutes" },
        )
      }
      lateToleranceMinutes = value
    }
  }

  const updated: Company = {
    ...current,
    name,
    address,
    workStartTime,
    workEndTime,
    lateToleranceMinutes,
  }

  db.companies[index] = updated
  saveDb(db)
  return updated
}

function handleProfileUpdate(db: MockDb, user: MockUser, body: unknown): AuthResponse {
  const input = readBody<{ name?: string }>(body)
  const name = String(input.name ?? "").trim()

  if (!name) {
    throw new ApiError(400, "VALIDATION_ERROR", "Nama wajib diisi.", {
      field: "name",
    })
  }

  if (name.length > 80) {
    throw new ApiError(400, "VALIDATION_ERROR", "Nama maksimal 80 karakter.", {
      field: "name",
    })
  }

  user.name = name
  saveDb(db)
  const company = db.companies.find((item) => item.id === user.companyId)
  return { user: toAuthUser(user, company) }
}

function findAttendance(
  db: MockDb,
  user: MockUser,
  attendanceId: string,
): AttendanceRecord {  const record = db.attendance.find((item) => item.id === attendanceId)
  if (!record) {
    throw new ApiError(404, "ATTENDANCE_NOT_FOUND", "Catatan absensi tidak ditemukan.")
  }

  if (user.role === "hr_admin") {
    const employee = db.employees.find(
      (item) => item.id === record.employeeId,
    )
    if (!employee || employee.companyId !== user.companyId) {
      throw new ApiError(
        404,
        "ATTENDANCE_NOT_FOUND",
        "Catatan absensi tidak ditemukan.",
      )
    }
    return record
  }

  if (user.role === "employee" && user.employeeId === record.employeeId) {
    return record
  }

  throw new ApiError(403, "FORBIDDEN", "Anda tidak memiliki akses ke catatan ini.")
}

export async function handleMockRequest<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  await sleep(method === "GET" ? 120 : 320)

  const db = getDb()
  const url = new URL(path, "http://mock.local")
  const { pathname } = url

  // Authentication
  if (pathname === "/api/auth/login" && method === "POST") {
    return handleLogin(db, body) as T
  }

  if (pathname === "/api/auth/register" && method === "POST") {
    return handleRegister(db, body) as T
  }

  if (pathname === "/api/auth/verify-email" && method === "POST") {
    return handleVerifyEmail(db, body) as T
  }

  if (pathname === "/api/auth/resend-verification" && method === "POST") {
    return handleResendVerification(db, body) as T
  }

  if (pathname === "/api/auth/me" && method === "GET") {
    return handleMe(db) as T
  }

  if (pathname === "/api/auth/logout" && method === "POST") {
    setMockSessionUserId(null)
    return undefined as T
  }

  const user = requireUser(db)

  if (pathname === "/api/auth/profile" && method === "PATCH") {
    return handleProfileUpdate(db, user, body) as T
  }

  // Employees
  if (pathname === "/api/employees" && method === "GET") {
    requireRole(user, "hr_admin")
    return handleEmployeesGet(db, user, url) as T
  }

  if (pathname === "/api/employees" && method === "POST") {
    requireRole(user, "hr_admin")
    return handleEmployeeCreate(db, user, body) as T
  }

  const employeeMatch = pathname.match(/^\/api\/employees\/([^/]+)$/)
  if (employeeMatch) {
    requireRole(user, "hr_admin")
    const employeeId = decodeURIComponent(employeeMatch[1] ?? "")

    if (method === "GET") {
      const employee = db.employees.find(
        (item) => item.id === employeeId && item.companyId === user.companyId,
      )
      if (!employee) {
        throw new ApiError(404, "EMPLOYEE_NOT_FOUND", "Karyawan tidak ditemukan.")
      }
      return employee as T
    }

    if (method === "PATCH") {
      return handleEmployeeUpdate(db, user, employeeId, body) as T
    }

    if (method === "DELETE") {
      return handleEmployeeDelete(db, user, employeeId) as T
    }
  }

  // Attendance
  if (pathname === "/api/attendance/check-in" && method === "POST") {
    return (await handleCheckIn(db, user, body)) as T
  }

  if (pathname === "/api/attendance/check-out" && method === "POST") {
    return (await handleCheckOut(db, user, body)) as T
  }

  if (pathname === "/api/attendance/me" && method === "GET") {
    return handleMyAttendance(db, user, url) as T
  }

  if (pathname === "/api/attendance/corrections" && method === "POST") {
    return handleCorrectionCreate(db, user, body) as T
  }

  if (pathname === "/api/attendance/corrections/me" && method === "GET") {
    return handleMyCorrections(db, user) as T
  }

  if (pathname === "/api/attendance/history" && method === "GET") {
    return handleMyAttendanceHistory(db, user) as T
  }

  if (pathname === "/api/attendance" && method === "GET") {
    requireRole(user, "hr_admin")
    return handleAttendanceList(db, user, url) as T
  }

  if (pathname === "/api/attendance/daily-summary" && method === "GET") {
    requireRole(user, "hr_admin")
    return handleDailySummary(db, user, url) as T
  }

  // Leaves
  if (pathname === "/api/leaves" && method === "GET") {
    return handleLeavesList(db, user, url) as T
  }

  if (pathname === "/api/leaves" && method === "POST") {
    return handleLeaveCreate(db, user, body) as T
  }

  const leaveMatch = pathname.match(/^\/api\/leaves\/([^/]+)$/)
  if (leaveMatch && method === "GET") {
    return handleLeaveGet(
      db,
      user,
      decodeURIComponent(leaveMatch[1] ?? ""),
    ) as T
  }

  if (leaveMatch && method === "PATCH") {
    return handleLeaveDecide(
      db,
      user,
      decodeURIComponent(leaveMatch[1] ?? ""),
      body,
    ) as T
  }

  if (pathname === "/api/company" && method === "GET") {
    // Employees need the work-hours policy to render clock windows and the
    // late/on-time status; only updates stay restricted to HR.
    return handleCompanyGet(db, user) as T
  }

  if (pathname === "/api/company" && method === "PATCH") {
    return handleCompanyUpdate(db, user, body) as T
  }

  const photoUrlMatch = pathname.match(/^\/api\/attendance\/([^/]+)\/photo-url$/)
  if (photoUrlMatch && method === "GET") {
    const record = findAttendance(
      db,
      user,
      decodeURIComponent(photoUrlMatch[1] ?? ""),
    )

    if (!record.photoUrl) {
      throw new ApiError(404, "PHOTO_NOT_FOUND", "Foto check-in tidak tersedia.")
    }

    return {
      url: record.photoUrl,
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    } as T
  }

  const attendanceMatch = pathname.match(/^\/api\/attendance\/([^/]+)$/)
  if (attendanceMatch && method === "GET") {
    const record = findAttendance(
      db,
      user,
      decodeURIComponent(attendanceMatch[1] ?? ""),
    )
    return record as T
  }

  throw new ApiError(404, "NOT_FOUND", "Endpoint tidak ditemukan.")
}
