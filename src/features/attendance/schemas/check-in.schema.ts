import { z } from "zod"
import {
  ALLOWED_PHOTO_MIME_TYPES,
  MAX_PHOTO_BYTES,
} from "../lib/photo"

export const checkInSchema = z.object({
  photo: z
    .custom<File | null>((value) => value instanceof File, {
      message: "Pilih foto check-in terlebih dahulu.",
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
})

export type CheckInFormValues = z.infer<typeof checkInSchema>
