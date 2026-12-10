import { z } from "zod"

export const manualAttendanceSchema = z.object({
  employeeId: z.string().min(1, "Pilih karyawan."),
  workDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal kerja."),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Isi jam check-in (HH:mm WIB)."),
})

export type ManualAttendanceFormValues = z.infer<typeof manualAttendanceSchema>
