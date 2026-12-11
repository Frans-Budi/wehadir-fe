import { z } from "zod"
import { getJakartaDateString } from "@/lib/date"

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^\d{2}:\d{2}$/

/**
 * Employee cuti/izin/sakit submission. Day type uses an inclusive date range;
 * hour type uses a single date plus a start/end time in Asia/Jakarta.
 */
export const leaveRequestSchema = z
  .object({
    type: z.enum(["cuti", "izin", "sakit"]),
    durationType: z.enum(["day", "hour"]),
    startDate: z
      .string()
      .regex(DATE_PATTERN, "Pilih tanggal.")
      .refine(
        (value) => value >= getJakartaDateString(),
        "Tanggal tidak boleh sudah lewat.",
      ),
    endDate: z.string().regex(DATE_PATTERN, "Pilih tanggal selesai."),
    startTime: z.string(),
    endTime: z.string(),
    reason: z
      .string()
      .trim()
      .min(10, "Alasan minimal 10 karakter.")
      .max(300, "Alasan maksimal 300 karakter."),
  })
  .superRefine((values, ctx) => {
    if (values.durationType === "day") {
      if (values.endDate < values.startDate) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
        })
      }
      return
    }

    if (!TIME_PATTERN.test(values.startTime)) {
      ctx.addIssue({
        code: "custom",
        path: ["startTime"],
        message: "Pilih waktu mulai.",
      })
    }

    if (!TIME_PATTERN.test(values.endTime)) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "Pilih waktu selesai.",
      })
    } else if (TIME_PATTERN.test(values.startTime) && values.endTime <= values.startTime) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "Waktu selesai harus setelah waktu mulai.",
      })
    }
  })

export type LeaveRequestFormValues = z.infer<typeof leaveRequestSchema>
