import { z } from "zod"

export const companySchema = z.object({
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

export type CompanyFormValues = z.infer<typeof companySchema>
