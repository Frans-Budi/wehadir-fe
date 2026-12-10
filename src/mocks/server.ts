"use client";

import {
  compressPhotoToDataUrl,
  validatePhotoFile,
} from "@/features/attendance/lib/photo"
import { ApiError } from "@/lib/api-error"
import { getJakartaDateString } from "@/lib/date"
import { sleep } from "@/lib/utils"
import type {
  AttendanceRecord,
  AttendanceResponse,
  AttendanceSummary,
  AuthResponse,
  EmailVerificationChallenge,
  Employee,
  EmployeesResponse,
  EmployeeStatus,
  EmployeeSummary,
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
const VERIFICATION_TTL_MS = 10 * 60 * 1000

interface EmployeeInput {
  employeeCode: string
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
  const employeeCode = String(input.employeeCode ?? "").trim().toUpperCase()
  const fullName = String(input.fullName ?? "").trim()
  const email = String(input.email ?? "").trim().toLowerCase()
  const status: EmployeeStatus = input.status === "inactive" ? "inactive" : "active"

  if (!employeeCode || !fullName || !email) {
    throw new ApiError(400, "VALIDATION_ERROR", "Semua kolom wajib diisi.")
  }

  return { employeeCode, fullName, email, status }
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
  if (!user || user.password !== password || !user.isActive) {
    throw new ApiError(
      401,
      "INVALID_CREDENTIALS",
      "Email atau password salah.",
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
    id: `ver_${crypto.randomUUID()}`,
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
  const companyId = `cmp_${crypto.randomUUID()}`

  db.companies.push({
    id: companyId,
    name: pending.companyName,
    address: pending.companyAddress,
    createdAt: timestamp,
  })

  const user: MockUser = {
    id: `usr_${crypto.randomUUID()}`,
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
        employee.employeeCode.toLowerCase().includes(query) ||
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
        item.employeeCode === input.employeeCode,
    )
  ) {
    throw new ApiError(409, "EMPLOYEE_CODE_EXISTS", "Kode karyawan sudah digunakan.", {
      field: "employeeCode",
    })
  }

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
    id: `emp_${crypto.randomUUID()}`,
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
        item.employeeCode === input.employeeCode,
    )
  ) {
    throw new ApiError(409, "EMPLOYEE_CODE_EXISTS", "Kode karyawan sudah digunakan.", {
      field: "employeeCode",
    })
  }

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
    linkedUser.employeeCode = updated.employeeCode
    linkedUser.isActive = updated.status === "active"
  }

  saveDb(db)
  return updated
}

function handleEmployeeDeactivate(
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

  const updated: Employee = {
    ...existing,
    status: "inactive",
    updatedAt: new Date().toISOString(),
  }

  db.employees[index] = updated

  const linkedUser = db.users.find(
    (item) => item.employeeId === employeeId && item.companyId === user.companyId,
  )
  if (linkedUser) linkedUser.isActive = false

  saveDb(db)
  return updated
}

async function handleCheckIn(db: MockDb, user: MockUser, body: unknown): Promise<AttendanceRecord> {
  requireRole(user, "employee")

  if (!(body instanceof FormData)) {
    throw new ApiError(400, "INVALID_BODY", "Foto check-in tidak ditemukan.")
  }

  const photo = body.get("photo")
  if (!(photo instanceof File)) {
    throw new ApiError(400, "PHOTO_REQUIRED", "Pilih foto check-in terlebih dahulu.")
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
      "Anda sudah check-in hari ini. Satu check-in per hari kerja.",
      { workDate },
    )
  }

  const employee = db.employees.find((item) => item.id === user.employeeId)
  if (!employee || employee.status !== "active") {
    throw new ApiError(403, "EMPLOYEE_INACTIVE", "Akun karyawan tidak aktif.")
  }

  const photoUrl = await compressPhotoToDataUrl(photo)
  const photoSize = Math.round((photoUrl.length * 3) / 4)
  const record: AttendanceRecord = {
    id: `att_${crypto.randomUUID()}`,
    employeeId: employee.id,
    employeeCode: employee.employeeCode,
    employeeName: employee.fullName,
    workDate,
    checkInAt: new Date().toISOString(),
    photoUrl,
    photoMime: "image/jpeg",
    photoSize,
  }

  db.attendance.push(record)
  saveDb(db)
  return record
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

function findAttendance(
  db: MockDb,
  user: MockUser,
  attendanceId: string,
): AttendanceRecord {
  const record = db.attendance.find((item) => item.id === attendanceId)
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
      return handleEmployeeDeactivate(db, user, employeeId) as T
    }
  }

  // Attendance
  if (pathname === "/api/attendance/check-in" && method === "POST") {
    return (await handleCheckIn(db, user, body)) as T
  }

  if (pathname === "/api/attendance/me" && method === "GET") {
    return handleMyAttendance(db, user, url) as T
  }

  if (pathname === "/api/attendance" && method === "GET") {
    requireRole(user, "hr_admin")
    return handleAttendanceList(db, user, url) as T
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
