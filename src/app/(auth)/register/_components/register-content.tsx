"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage, getErrorField } from "@/lib/api-error";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/features/auth/schemas/register.schema";
import { paths } from "@/lib/routes";
import { AuthShell } from "../../_components/auth-shell";
import {
  AuthButton,
  AuthField,
  AuthFormError,
  AuthInput,
  PasswordInput,
} from "../../_components/auth-form";
import { AuthFootnote } from "../../_components/auth-footnote";
import { AuthLink } from "../../_components/auth-link";
import { AuthSubtitle } from "../../_components/auth-subtitle";
import {
  toRegistrationDraft,
  type RegistrationFlowState,
} from "../../_components/registration-flow";
import {
  readRegistrationDraft,
  saveRegistrationDraft,
  saveRegistrationFlow,
} from "../../_components/registration-storage";

export function RegisterContent() {
  const { register: registerAccount, registerPending } = useAuth();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onSubmit",
    reValidateMode: "onBlur",
    defaultValues: {
      companyName: "",
      companyAddress: "",
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    const draft = readRegistrationDraft();
    if (!draft) return;

    form.reset({
      ...draft,
      password: "",
      confirmPassword: "",
    });
  }, [form]);

  async function onSubmit(values: RegisterFormValues) {
    setFormError(null);

    try {
      const challenge = await registerAccount({
        companyName: values.companyName.trim(),
        companyAddress: values.companyAddress?.trim() || undefined,
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      const draft = toRegistrationDraft(values);
      saveRegistrationDraft(draft);

      const flow: RegistrationFlowState = {
        challenge,
        draft,
      };
      saveRegistrationFlow(flow);

      toast.success("Kode verifikasi dikirim. Periksa email Anda.");
      router.push(paths.registerOtp);
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Tidak dapat memulai pendaftaran. Coba lagi.",
      );
      const field = getErrorField(error);

      if (field === "email") {
        form.setError("email", { message });
      }

      setFormError(message);
      toast.error(message);
    }
  }

  return (
    <AuthShell
      title="Mulai kelola tim Anda hari ini."
      description="Daftarkan perusahaan Anda. Absensi dan rekap kehadiran langsung siap dipakai oleh tim."
      bullets={[
        "Daftar dalam satu menit",
        "Check-in karyawan dengan foto",
        "Rekap kehadiran otomatis",
        "Data terpisah per perusahaan",
      ]}
    >
      <div>
        <h1>Daftarkan perusahaan</h1>
        <AuthSubtitle>
          Isi data perusahaan dan akun pemilik. Kami akan mengirim kode
          verifikasi ke email Anda.
        </AuthSubtitle>

        {formError && (
          <AuthFormError title="Gagal mendaftar" message={formError} />
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-6">
          <FieldGroup className="gap-4">
            <Controller
              name="companyName"
              control={form.control}
              render={({ field, fieldState }) => (
                <AuthField
                  id="companyName"
                  label="Nama Perusahaan"
                  required
                  invalid={fieldState.invalid}
                  error={fieldState.error}
                >
                  <AuthInput
                    {...field}
                    id="companyName"
                    autoComplete="organization"
                    placeholder="PT Maju Jaya"
                    aria-invalid={fieldState.invalid}
                    disabled={registerPending}
                  />
                </AuthField>
              )}
            />

            <Controller
              name="companyAddress"
              control={form.control}
              render={({ field, fieldState }) => (
                <AuthField
                  id="companyAddress"
                  label="Alamat Perusahaan"
                  invalid={fieldState.invalid}
                  error={fieldState.error}
                >
                  <AuthInput
                    {...field}
                    id="companyAddress"
                    autoComplete="street-address"
                    placeholder="Opsional"
                    aria-invalid={fieldState.invalid}
                    disabled={registerPending}
                  />
                </AuthField>
              )}
            />

            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <AuthField
                  id="name"
                  label="Nama Anda (Pemilik)"
                  required
                  invalid={fieldState.invalid}
                  error={fieldState.error}
                  className="pt-3"
                >
                  <AuthInput
                    {...field}
                    id="name"
                    autoComplete="name"
                    placeholder="Nama lengkap"
                    aria-invalid={fieldState.invalid}
                    disabled={registerPending}
                  />
                </AuthField>
              )}
            />

            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <AuthField
                  id="email"
                  label="Email"
                  required
                  invalid={fieldState.invalid}
                  error={fieldState.error}
                >
                  <AuthInput
                    {...field}
                    id="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="nama@perusahaan.com"
                    aria-invalid={fieldState.invalid}
                    disabled={registerPending}
                  />
                </AuthField>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <AuthField
                  id="password"
                  label="Password"
                  required
                  invalid={fieldState.invalid}
                  error={fieldState.error}
                >
                  <PasswordInput
                    {...field}
                    id="password"
                    autoComplete="new-password"
                    placeholder="Minimal 8 karakter"
                    aria-invalid={fieldState.invalid}
                    disabled={registerPending}
                  />
                </AuthField>
              )}
            />

            <Controller
              name="confirmPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <AuthField
                  id="confirmPassword"
                  label="Konfirmasi Password"
                  required
                  invalid={fieldState.invalid}
                  error={fieldState.error}
                >
                  <PasswordInput
                    {...field}
                    id="confirmPassword"
                    autoComplete="new-password"
                    placeholder="Ulangi password"
                    aria-invalid={fieldState.invalid}
                    disabled={registerPending}
                  />
                </AuthField>
              )}
            />

            <AuthButton
              type="submit"
              size="lg"
              className="mt-1"
              disabled={registerPending}
            >
              {registerPending ? (
                <>
                  <Spinner className="size-4" />
                  Mengirim kode…
                </>
              ) : (
                "Daftar & kirim kode"
              )}
            </AuthButton>
          </FieldGroup>
        </form>

        <AuthFootnote>
          Sudah punya akun? <AuthLink href={paths.login}>Masuk di sini</AuthLink>
        </AuthFootnote>
        <AuthFootnote className="mt-2 text-xs">
          Hanya untuk pemilik perusahaan. Akun karyawan dikelola lewat dasbor.
        </AuthFootnote>
      </div>
    </AuthShell>
  );
}
