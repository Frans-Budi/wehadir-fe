import { z } from "zod"

export const employeeSchema = z.object({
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
