"use client";

import {
  addCalendarDays,
  getJakartaDateString,
  getPreviousWorkdays,
} from "@/lib/date"
import { DEFAULT_WORK_END_TIME, DEFAULT_WORK_START_TIME } from "@/lib/work-time"
import { createUuid } from "@/lib/utils"
import type {
  AttendanceCorrection,
  AttendanceRecord,
  AuthUser,
  Company,
  Employee,
  LeaveRequest,
  Role,
} from "@/types/models"

const DB_STORAGE_KEY = "absensi-wfh:mock-db:v7"
/** Older keys; read once to migrate existing demo data without losing it. */
const LEGACY_DB_KEYS = [
  "absensi-wfh:mock-db:v6",
  "absensi-wfh:mock-db:v5",
  "absensi-wfh:mock-db:v4",
] as const
const SESSION_STORAGE_KEY = "absensi-wfh:mock-session:v1"
const DB_VERSION = 7

export interface MockUser {
  id: string
  companyId: string
  name: string
  email: string
  /** Demo-only plaintext password. A real backend stores an Argon2id hash. */
  password: string
  role: Role
  employeeId: string | null
  employeeCode: string | null
  isActive: boolean
}

export interface PendingRegistration {
  id: string
  companyName: string
  companyAddress: string | null
  name: string
  email: string
  /** Demo-only plaintext password kept until the email is verified. */
  password: string
  code: string
  expiresAt: string
  createdAt: string
}

export interface MockDb {
  version: number
  companies: Company[]
  users: MockUser[]
  employees: Employee[]
  attendance: AttendanceRecord[]
  leaves: LeaveRequest[]
  corrections: AttendanceCorrection[]
  pendingRegistrations: PendingRegistration[]
}

const PHOTO_PALETTES = [
  ["#19335a", "#c7d7ec"],
  ["#1d4ed8", "#bfdbfe"],
  ["#9a3412", "#fed7aa"],
  ["#6d28d9", "#ddd6fe"],
  ["#166534", "#bbf7d0"],
  ["#9f1239", "#fecdd3"],
]

function createSeedPhoto(
  name: string,
  workDate: string,
  seed: number,
): { url: string | null; mime: string; size: number } {
  if (typeof document === "undefined") {
    return { url: null, mime: "image/jpeg", size: 0 }
  }

  const canvas = document.createElement("canvas")
  canvas.width = 960
  canvas.height = 720
  const context = canvas.getContext("2d")

  if (!context) return { url: null, mime: "image/jpeg", size: 0 }

  const [from, to] = PHOTO_PALETTES[seed % PHOTO_PALETTES.length] as [string, string]
  const gradient = context.createLinearGradient(0, 0, 960, 720)
  gradient.addColorStop(0, from)
  gradient.addColorStop(1, to)
  context.fillStyle = gradient
  context.fillRect(0, 0, 960, 720)

  context.globalAlpha = 0.16
  context.fillStyle = "#ffffff"
  context.beginPath()
  context.arc(760, 150, 190, 0, Math.PI * 2)
  context.fill()
  context.beginPath()
  context.arc(130, 620, 240, 0, Math.PI * 2)
  context.fill()
  context.globalAlpha = 1

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  context.fillStyle = "rgba(255, 255, 255, 0.22)"
  context.beginPath()
  context.arc(480, 300, 118, 0, Math.PI * 2)
  context.fill()

  context.fillStyle = "#ffffff"
  context.font = "600 104px 'Inter Variable', Arial, sans-serif"
  context.textAlign = "center"
  context.textBaseline = "middle"
  context.fillText(initials, 480, 304)

  context.font = "500 28px 'Inter Variable', Arial, sans-serif"
  context.fillText(name, 480, 470)

  context.font = "400 22px 'IBM Plex Mono', monospace"
  context.fillStyle = "rgba(255, 255, 255, 0.78)"
  context.fillText(workDate, 480, 512)

  context.font = "500 16px 'Inter Variable', Arial, sans-serif"
  context.fillText("BUKTI CHECK-IN WFH", 480, 606)

  const url = canvas.toDataURL("image/jpeg", 0.68)
  const size = Math.round((url.length * 3) / 4)

  return { url, mime: "image/jpeg", size }
}

function createSeedDb(): MockDb {
  const now = new Date().toISOString()

  const companies: Company[] = [
    {
      id: "cmp_demo",
      name: "PT Nusantara Digital",
      address: "Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan",
      workStartTime: DEFAULT_WORK_START_TIME,
      workEndTime: DEFAULT_WORK_END_TIME,
      lateToleranceMinutes: null,
      createdAt: "2026-01-02T02:00:00.000Z",
    },
  ]

  const employees: Employee[] = [
    {
      id: "emp_001",
      companyId: "cmp_demo",
      fullName: "Budi Santoso",
      email: "budi@absensi.test",
      status: "active",
      createdAt: "2026-01-08T02:00:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_002",
      companyId: "cmp_demo",
      fullName: "Rina Kartika",
      email: "rina@absensi.test",
      status: "active",
      createdAt: "2026-01-08T02:05:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_003",
      companyId: "cmp_demo",
      fullName: "Agus Prasetyo",
      email: "agus@absensi.test",
      status: "inactive",
      createdAt: "2026-02-11T02:10:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_004",
      companyId: "cmp_demo",
      fullName: "Maya Lestari",
      email: "maya@absensi.test",
      status: "active",
      createdAt: "2026-03-02T02:15:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_005",
      companyId: "cmp_demo",
      fullName: "Dimas Pratama",
      email: "dimas@absensi.test",
      status: "active",
      createdAt: "2026-03-02T02:20:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_006",
      companyId: "cmp_demo",
      fullName: "Nadia Putri",
      email: "nadia@absensi.test",
      status: "active",
      createdAt: "2026-04-14T02:25:00.000Z",
      updatedAt: now,
    },
  ]

  const users: MockUser[] = [
    {
      id: "usr_hr_001",
      companyId: "cmp_demo",
      name: "Sari Wulandari",
      email: "hr@absensi.test",
      password: "password123",
      role: "hr_admin",
      employeeId: null,
      employeeCode: null,
      isActive: true,
    },
    {
      id: "usr_emp_001",
      companyId: "cmp_demo",
      name: "Budi Santoso",
      email: "budi@absensi.test",
      password: "password123",
      role: "employee",
      employeeId: "emp_001",
      employeeCode: "EMP-001",
      isActive: true,
    },
    {
      id: "usr_emp_002",
      companyId: "cmp_demo",
      name: "Rina Kartika",
      email: "rina@absensi.test",
      password: "password123",
      role: "employee",
      employeeId: "emp_002",
      employeeCode: "EMP-002",
      isActive: true,
    },
    {
      id: "usr_emp_003",
      companyId: "cmp_demo",
      name: "Agus Prasetyo",
      email: "agus@absensi.test",
      password: "password123",
      role: "employee",
      employeeId: "emp_003",
      employeeCode: "EMP-003",
      isActive: false,
    },
  ]

  const attendance: AttendanceRecord[] = []
  const workdays = getPreviousWorkdays(10)

  // Check-in times drift around the 09:00 WIB work-start rule so the demo has
  // both "hadir" and "terlambat" days (see features/attendance/lib/status.ts).
  workdays.forEach((workDate, dayIndex) => {
    ;(["emp_001", "emp_002"] as const).forEach((employeeId, employeeIndex) => {
      const employee = employees.find((item) => item.id === employeeId)
      if (!employee) return

      const jakartaMinutes = 8 * 60 + 40 + ((dayIndex * 23 + employeeIndex * 17) % 75)
      const utcMinutes = jakartaMinutes - 7 * 60
      const hour = String(Math.floor(utcMinutes / 60)).padStart(2, "0")
      const minute = String(utcMinutes % 60).padStart(2, "0")
      // Past workdays are already over, so they carry a clock-out time.
      const checkOutUtcMinutes = jakartaMinutes + 8 * 60 + ((dayIndex * 13 + employeeIndex * 29) % 45) - 7 * 60
      const outHour = String(Math.floor(checkOutUtcMinutes / 60)).padStart(2, "0")
      const outMinute = String(checkOutUtcMinutes % 60).padStart(2, "0")
      const photo = createSeedPhoto(
        employee.fullName,
        workDate,
        dayIndex + employeeIndex,
      )

      attendance.push({
        id: `att_${workDate}_${employee.id}`,
        employeeId: employee.id,
          employeeCode: employee.id,
        employeeName: employee.fullName,
        workDate,
        checkInAt: new Date(`${workDate}T${hour}:${minute}:00.000Z`).toISOString(),
        checkOutAt: new Date(`${workDate}T${outHour}:${outMinute}:00.000Z`).toISOString(),
        photoUrl: photo.url,
        photoMime: photo.mime,
        photoSize: photo.size,
      })
    })
  })

  // Rina already checked in today so the HR screens have same-day data; Budi
  // deliberately has not, so the employee check-in flow stays testable.
  const rina = employees[1]
  if (rina) {
    const today = getJakartaDateString()
    const photo = createSeedPhoto(rina.fullName, today, 3)
    attendance.push({
      id: `att_${today}_${rina.id}`,
      employeeId: rina.id,
      employeeCode: rina.id,
      employeeName: rina.fullName,
      workDate: today,
      // 08:12 WIB — inside the default 08:00 clock-in window and on time.
      checkInAt: new Date(`${today}T01:12:00.000Z`).toISOString(),
      // Still working — clock-out stays null so the employee flow can test it.
      checkOutAt: null,
      photoUrl: photo.url,
      photoMime: photo.mime,
      photoSize: photo.size,
    })
  }

  return {
    version: DB_VERSION,
    companies,
    users,
    employees,
    attendance,
    leaves: createSeedLeaves(employees),
    corrections: createSeedCorrections(employees),
    pendingRegistrations: [],
  }
}

/**
 * Seed "lupa absen" submissions anchored to "today" so the employee Absensi
 * screen always has history. Types cover both missed clocks; statuses cover
 * pending and approved so the demo can show every badge state.
 */
function createSeedCorrections(employees: Employee[]): AttendanceCorrection[] {
  const today = getJakartaDateString()

  const find = (id: string) => employees.find((employee) => employee.id === id)

  const push = (
    employeeId: string,
    type: AttendanceCorrection["type"],
    status: AttendanceCorrection["status"],
    workDate: string,
    time: string,
    reason: string,
    createdAtOffsetDays: number,
  ) => {
    const employee = find(employeeId)
    if (!employee) return

    const createdAt = new Date(
      `${addCalendarDays(today, createdAtOffsetDays)}T03:00:00.000Z`,
    ).toISOString()

    corrections.push({
      id: `cor_${createUuid()}`,
      employeeId: employee.id,
        employeeCode: employee.id,
      employeeName: employee.fullName,
      workDate,
      time,
      type,
      reason,
      status,
      createdAt,
      decidedAt:
        status === "pending"
          ? null
          : new Date(
              `${addCalendarDays(today, createdAtOffsetDays + 1)}T05:00:00.000Z`,
            ).toISOString(),
    })
  }

  const corrections: AttendanceCorrection[] = []

  // Yesterday's missed clock-in, still awaiting an HR decision.
  push(
    "emp_001",
    "clock_in",
    "pending",
    addCalendarDays(today, -1),
    "08:30",
    "Langsung rapat dengan klien di luar kota, lupa clock in dari ponsel.",
    -1,
  )
  // Approved historical correction for Rina.
  push(
    "emp_002",
    "clock_out",
    "approved",
    addCalendarDays(today, -3),
    "17:05",
    "Internet di rumah terputus saat jam pulang, clock out tidak terkirim.",
    -3,
  )

  return corrections
}

/**
 * Seed leave requests anchored to "today" so the dashboard, the daily
 * attendance rollup, and the Cuti & Izin screen always have data. Employees
 * with seeded attendance (emp_001/emp_002) only get future leave to avoid
 * conflicting with their attendance records.
 */
function createSeedLeaves(employees: Employee[]): LeaveRequest[] {
  const today = getJakartaDateString()

  const at = (dayOffset: number, hour = 3): string => {
    const date = addCalendarDays(today, dayOffset)
    return new Date(`${date}T${String(hour).padStart(2, "0")}:00:00.000Z`).toISOString()
  }

  const find = (id: string) => employees.find((employee) => employee.id === id)

  const leaves: LeaveRequest[] = []
  const push = (
    employeeId: string,
    type: LeaveRequest["type"],
    status: LeaveRequest["status"],
    startDate: string,
    endDate: string,
    reason: string,
    createdAt: string,
    decidedAt: string | null = null,
  ) => {
    const employee = find(employeeId)
    if (!employee) return

    leaves.push({
      id: `lv_${employeeId}_${type}_${startDate}`,
      employeeId: employee.id,
        employeeCode: employee.id,
      employeeName: employee.fullName,
      type,
      durationType: "day",
      status,
      startDate,
      endDate,
      startTime: null,
      endTime: null,
      reason,
      attachmentUrl: null,
      createdAt,
      decidedAt,
    })
  }

  // Approved leave that spans today → feeds "Sedang Cuti hari ini".
  push(
    "emp_004",
    "cuti",
    "approved",
    addCalendarDays(today, -1),
    addCalendarDays(today, 1),
    "Acara pernikahan keluarga",
    at(-3),
    at(-2, 5),
  )
  // Pending leave that covers today → feeds "Perlu Approval".
  push(
    "emp_006",
    "izin",
    "pending",
    today,
    today,
    "Mengurus dokumen di kelurahan",
    at(-1, 2),
  )
  // Future pending request → fills the "Menunggu" tab without touching today.
  push(
    "emp_001",
    "cuti",
    "pending",
    addCalendarDays(today, 3),
    addCalendarDays(today, 5),
    "Liburan keluarga ke luar kota",
    at(-1, 4),
  )
  // Historical records → fill the "Disetujui" and "Ditolak" tabs.
  push(
    "emp_006",
    "sakit",
    "approved",
    addCalendarDays(today, -7),
    addCalendarDays(today, -7),
    "Demam, ada surat keterangan dokter",
    at(-8, 2),
    at(-8, 6),
  )
  push(
    "emp_005",
    "izin",
    "rejected",
    addCalendarDays(today, -3),
    addCalendarDays(today, -3),
    "Keperluan pribadi",
    at(-5, 2),
    at(-4, 5),
  )

  return leaves
}

let memoryDb: MockDb | null = null

function persist(db: MockDb): void {
  memoryDb = db

  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db))
  } catch {
    // Photos can exceed the localStorage quota; keep the in-memory copy so the
    // current session still works.
  }
}

/** Older companies predate the operational work-hours settings. */
function normalizeCompany(company: Company): Company {
  return {
    ...company,
    workStartTime: company.workStartTime ?? DEFAULT_WORK_START_TIME,
    workEndTime: company.workEndTime ?? DEFAULT_WORK_END_TIME,
    lateToleranceMinutes: company.lateToleranceMinutes ?? null,
  }
}

/** Normalize leave records written before hour-based leave existed. */
function normalizeLeave(leave: LeaveRequest): LeaveRequest {
  const durationType = leave.durationType === "hour" ? "hour" : "day"

  return {
    ...leave,
    durationType,
    startTime: durationType === "hour" ? (leave.startTime ?? null) : null,
    endTime: durationType === "hour" ? (leave.endTime ?? null) : null,
    attachmentUrl: leave.attachmentUrl ?? null,
  }
}

/**
 * Older databases predate `checkOutAt` on attendance records and the `leaves`
 * and `corrections` collections. Keep user data (registered accounts, created
 * employees) and graft the new fields on top of it.
 */
function migrateLegacyDb(parsed: MockDb): MockDb {
  const attendance = (parsed.attendance ?? []).map((record) => ({
    ...record,
    checkOutAt: record.checkOutAt ?? null,
  })) as AttendanceRecord[]

  const leaves = Array.isArray(parsed.leaves)
    ? parsed.leaves.map(normalizeLeave)
    : createSeedLeaves(parsed.employees ?? [])

  const corrections = Array.isArray(parsed.corrections)
    ? parsed.corrections
    : createSeedCorrections(parsed.employees ?? [])

  const companies = (parsed.companies ?? []).map(normalizeCompany)

  return {
    ...parsed,
    version: DB_VERSION,
    companies,
    attendance,
    leaves,
    corrections,
  }
}

export function getDb(): MockDb {
  if (memoryDb) return memoryDb

  try {
    const stored = localStorage.getItem(DB_STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored) as MockDb
      if (parsed.version === DB_VERSION) {
        memoryDb = parsed
        return parsed
      }
    }

    const legacy = LEGACY_DB_KEYS.map((key) => localStorage.getItem(key)).find(Boolean)
    if (legacy) {
      const parsed = JSON.parse(legacy) as MockDb
      const migrated = migrateLegacyDb(parsed)
      persist(migrated)
      return migrated
    }
  } catch {
    // Corrupt or unavailable storage falls back to a fresh seed.
  }

  const seeded = createSeedDb()
  persist(seeded)
  return seeded
}

export function saveDb(db: MockDb): void {
  persist(db)
}

export function resetDb(): void {
  memoryDb = null
  localStorage.removeItem(DB_STORAGE_KEY)
  for (const key of LEGACY_DB_KEYS) {
    localStorage.removeItem(key)
  }
  localStorage.removeItem("absensi-wfh:mock-db:v1")
  localStorage.removeItem("absensi-wfh:mock-db:v2")
  localStorage.removeItem("absensi-wfh:mock-db:v3")
  localStorage.removeItem(SESSION_STORAGE_KEY)
}

export function getMockSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setMockSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(SESSION_STORAGE_KEY, userId)
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    }
  } catch {
    // Session persistence is a demo convenience; ignore storage failures.
  }
}

export function toAuthUser(user: MockUser, company?: Company): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    employeeId: user.employeeId,
    employeeCode: user.employeeCode,
    companyId: user.companyId,
    companyName: company?.name ?? null,
  }
}
