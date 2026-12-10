import { z } from "zod"
import {
  ALLOWED_PHOTO_MIME_TYPES,
  MAX_PHOTO_BYTES,
} from "../lib/photo"

/**
 * Shared form for the Clock In / Clock Out sheet: a mandatory selfie-style
 * photo plus an optional keterangan (max 200 chars).
 */
export const clockSchema = z.object({
  photo: z
    .custom<File | null>((value) => value instanceof File, {
      message: "Pilih foto terlebih dahulu.",
    })
    .refine(
      (file) =>
        file === null ||
        ALLOWED_PHOTO_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_PHOTO_MIME_TYPES)[number],
        ),
      { message: "Gunakan foto JPG atau PNG." },
    )
    .refine((file) => file === null || file.size <= MAX_PHOTO_BYTES, {
      message: "Ukuran foto maksimal 5 MB.",
    }),
  note: z.string().trim().max(200, "Keterangan maksimal 200 karakter."),
})

export type ClockFormValues = z.infer<typeof clockSchema>
