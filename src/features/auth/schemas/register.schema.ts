import { z } from "zod";

export const registerSchema = z
  .object({
    companyName: z
      .string()
      .trim()
      .min(1, "Nama perusahaan wajib diisi.")
      .max(120, "Nama perusahaan maksimal 120 karakter."),
    companyAddress: z
      .string()
      .trim()
      .max(240, "Alamat perusahaan maksimal 240 karakter.")
      .optional(),
    name: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter.")
      .max(120, "Nama lengkap maksimal 120 karakter."),
    email: z
      .email("Format email tidak valid.")
      .trim()
      .min(1, "Email wajib diisi.")
      .max(255, "Email maksimal 255 karakter."),
    password: z
      .string()
      .min(8, "Password minimal 8 karakter.")
      .max(72, "Password maksimal 72 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak sama.",
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
