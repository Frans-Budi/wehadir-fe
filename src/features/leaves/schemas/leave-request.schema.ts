import { z } from "zod"
import { getJakartaDateString } from "@/lib/date"

/** Employee cuti/izin/sakit submission. Range is inclusive in Asia/Jakarta. */
export const leaveRequestSchema = z
  .object({
    type: z.enum(["cuti", "izin", "sakit"]),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal mulai.")
      .refine(
        (value) => value >= getJakartaDateString(),
        "Tanggal mulai tidak boleh sudah lewat.",
      ),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal selesai."),
    reason: z
      .string()
      .trim()
      .min(10, "Alasan minimal 10 karakter.")
      .max(300, "Alasan maksimal 300 karakter."),
  })
  .refine((values) => values.endDate >= values.startDate, {
    message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
    path: ["endDate"],
  })

export type LeaveRequestFormValues = z.infer<typeof leaveRequestSchema>
