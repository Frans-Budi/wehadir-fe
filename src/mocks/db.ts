"use client";

import { getJakartaDateString, getPreviousWorkdays } from "@/lib/date"
import type {
  AttendanceRecord,
  AuthUser,
  Company,
  Employee,
  Role,
} from "@/types/models"

const DB_STORAGE_KEY = "absensi-wfh:mock-db:v3"
const SESSION_STORAGE_KEY = "absensi-wfh:mock-session:v1"
const DB_VERSION = 3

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
      createdAt: "2026-01-02T02:00:00.000Z",
    },
  ]

  const employees: Employee[] = [
    {
      id: "emp_001",
      companyId: "cmp_demo",
      employeeCode: "EMP-001",
      fullName: "Budi Santoso",
      email: "budi@absensi.test",
      status: "active",
      createdAt: "2026-01-08T02:00:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_002",
      companyId: "cmp_demo",
      employeeCode: "EMP-002",
      fullName: "Rina Kartika",
      email: "rina@absensi.test",
      status: "active",
      createdAt: "2026-01-08T02:05:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_003",
      companyId: "cmp_demo",
      employeeCode: "EMP-003",
      fullName: "Agus Prasetyo",
      email: "agus@absensi.test",
      status: "inactive",
      createdAt: "2026-02-11T02:10:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_004",
      companyId: "cmp_demo",
      employeeCode: "EMP-004",
      fullName: "Maya Lestari",
      email: "maya@absensi.test",
      status: "active",
      createdAt: "2026-03-02T02:15:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_005",
      companyId: "cmp_demo",
      employeeCode: "EMP-005",
      fullName: "Dimas Pratama",
      email: "dimas@absensi.test",
      status: "active",
      createdAt: "2026-03-02T02:20:00.000Z",
      updatedAt: now,
    },
    {
      id: "emp_006",
      companyId: "cmp_demo",
      employeeCode: "EMP-006",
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

  workdays.forEach((workDate, dayIndex) => {
    ;(["emp_001", "emp_002"] as const).forEach((employeeId, employeeIndex) => {
      const employee = employees.find((item) => item.id === employeeId)
      if (!employee) return

      const jakartaMinutes = 7 * 60 + 45 + ((dayIndex * 7 + employeeIndex * 11) % 40)
      const utcMinutes = jakartaMinutes - 7 * 60
      const hour = String(Math.floor(utcMinutes / 60)).padStart(2, "0")
      const minute = String(utcMinutes % 60).padStart(2, "0")
      const photo = createSeedPhoto(
        employee.fullName,
        workDate,
        dayIndex + employeeIndex,
      )

      attendance.push({
        id: `att_${workDate}_${employee.employeeCode}`,
        employeeId: employee.id,
        employeeCode: employee.employeeCode,
        employeeName: employee.fullName,
        workDate,
        checkInAt: new Date(`${workDate}T${hour}:${minute}:00.000Z`).toISOString(),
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
      id: `att_${today}_${rina.employeeCode}`,
      employeeId: rina.id,
      employeeCode: rina.employeeCode,
      employeeName: rina.fullName,
      workDate: today,
      checkInAt: new Date(`${today}T00:52:00.000Z`).toISOString(),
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
    pendingRegistrations: [],
  }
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
  localStorage.removeItem("absensi-wfh:mock-db:v1")
  localStorage.removeItem("absensi-wfh:mock-db:v2")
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
