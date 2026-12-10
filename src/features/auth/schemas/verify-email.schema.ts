import { z } from "zod"

export const verifyEmailSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Masukkan 4 digit kode verifikasi."),
})

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>
