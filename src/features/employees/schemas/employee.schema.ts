import { z } from "zod"

export const employeeSchema = z.object({
  employeeCode: z
    .string()
    .trim()
    .min(1, "Kode karyawan wajib diisi.")
    .max(32, "Kode karyawan maksimal 32 karakter.")
    .regex(/^[A-Za-z0-9-]+$/, "Gunakan huruf, angka, atau tanda hubung."),
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(120, "Nama lengkap maksimal 120 karakter."),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid.")
    .max(255, "Email maksimal 255 karakter."),
  status: z.enum(["active", "inactive"]),
})

export type EmployeeFormValues = z.infer<typeof employeeSchema>
