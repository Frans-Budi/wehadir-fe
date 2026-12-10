import { z } from "zod"
import { getJakartaDateString } from "@/lib/date"

/** Employee "lupa absen" (missed clock) submission to HR. */
export const lupaAbsenSchema = z.object({
  /** YYYY-MM-DD in Asia/Jakarta; may not be in the future. */
  workDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal absen.")
    .refine(
      (value) => value <= getJakartaDateString(),
      "Tanggal absen tidak boleh di masa depan.",
    ),
  /** "HH:mm" WIB asserted by the employee. */
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Isi waktu absen (HH:mm WIB)."),
  /** Which clock was missed. */
  type: z.enum(["clock_in", "clock_out"]),
  reason: z
    .string()
    .trim()
    .min(10, "Alasan minimal 10 karakter.")
    .max(300, "Alasan maksimal 300 karakter."),
})

export type LupaAbsenFormValues = z.infer<typeof lupaAbsenSchema>
