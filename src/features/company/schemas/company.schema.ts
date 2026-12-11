import { z } from "zod"
import {
  LATE_TOLERANCE_MAX_MINUTES,
  WORK_TIME_PATTERN,
  timeToMinutes,
} from "@/lib/work-time"

export const companyProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama perusahaan minimal 2 karakter.")
    .max(120, "Nama perusahaan maksimal 120 karakter."),
  address: z
    .string()
    .trim()
    .max(400, "Alamat maksimal 400 karakter."),
})

export type CompanyProfileFormValues = z.infer<typeof companyProfileSchema>

export const companyOperationalSchema = z
  .object({
    workStartTime: z
      .string()
      .regex(WORK_TIME_PATTERN, "Jam masuk tidak valid."),
    workEndTime: z
      .string()
      .regex(WORK_TIME_PATTERN, "Jam keluar tidak valid."),
    lateToleranceMinutes: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === "" ||
          (/^\d+$/.test(value) && Number(value) <= LATE_TOLERANCE_MAX_MINUTES),
        `Isi 0–${LATE_TOLERANCE_MAX_MINUTES} menit, atau kosongkan.`,
      ),
  })
  .refine(
    (values) => timeToMinutes(values.workEndTime) > timeToMinutes(values.workStartTime),
    {
      message: "Jam keluar harus setelah jam masuk.",
      path: ["workEndTime"],
    },
  )

export type CompanyOperationalFormValues = z.infer<typeof companyOperationalSchema>
