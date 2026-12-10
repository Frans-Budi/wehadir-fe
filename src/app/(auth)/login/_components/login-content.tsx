"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Shield01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage } from "@/lib/api-error";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/login.schema";
import { getSafeRedirect } from "@/features/auth/lib/redirects";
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

const DEMO_ACCOUNTS = [
  {
    label: "Karyawan",
    email: "budi@absensi.test",
    password: "password123",
    icon: UserIcon,
  },
  {
    label: "HR Admin",
    email: "hr@absensi.test",
    password: "password123",
    icon: Shield01Icon,
  },
] as const;

export function LoginContent() {
  const { login, loginPending } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setFormError(null);

    try {
      const user = await login(values);
      toast.success(`Selamat datang, ${user.name}.`);
      router.replace(getSafeRedirect(user.role, from));
    } catch (error) {
      const message = getErrorMessage(error, "Tidak dapat masuk. Coba lagi.");
      setFormError(message);
      toast.error(message);
    }
  }

  function fillDemoAccount(email: string, password: string) {
    setFormError(null);
    form.reset({ email, password });
    form.setFocus("email");
  }

  return (
    <AuthShell
      title="Kelola tim Anda tanpa ribet."
      description="Absensi, rekap kehadiran, dan data karyawan dalam satu dasbor yang cepat dan mudah, dari mana saja."
      bullets={[
        "Check-in harian dengan foto",
        "Rekap kehadiran otomatis",
        "HR meninjau tanpa mengubah data",
        "Akses aman dengan email dan password",
      ]}
    >
      <div>
        <h1>Masuk ke dasbor</h1>
        <AuthSubtitle>Masukkan email dan password akun Anda.</AuthSubtitle>

        {formError && (
          <AuthFormError title="Gagal masuk" message={formError} />
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-6">
          <FieldGroup className="gap-4">
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <AuthField
                  id="email"
                  label="Email"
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
                    disabled={loginPending}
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
                  invalid={fieldState.invalid}
                  error={fieldState.error}
                >
                  <PasswordInput
                    {...field}
                    id="password"
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    aria-invalid={fieldState.invalid}
                    disabled={loginPending}
                  />
                </AuthField>
              )}
            />

            <AuthButton
              type="submit"
              size="lg"
              className="mt-1"
              disabled={loginPending}
            >
              {loginPending ? (
                <>
                  <Spinner className="size-4" />
                  Memeriksa akun…
                </>
              ) : (
                "Masuk"
              )}
            </AuthButton>
          </FieldGroup>
        </form>

        <AuthFootnote>
          Belum punya akun?{" "}
          <AuthLink href="/register">Daftarkan perusahaan</AuthLink>
        </AuthFootnote>
        <AuthFootnote className="mt-2 text-xs">
          Akun karyawan dibuat oleh HR melalui dasbor.
        </AuthFootnote>

        <div className="mt-7 border-t border-border pt-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Akun demo
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              password123
            </p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <AuthButton
                key={account.email}
                type="button"
                variant="outline"
                size="md"
                disabled={loginPending}
                onClick={() =>
                  fillDemoAccount(account.email, account.password)
                }
              >
                <HugeiconsIcon
                  icon={account.icon}
                  size={16}
                  strokeWidth={1.8}
                  className="text-[#0d7d57] dark:text-[#5ee0a9]"
                />
                {account.label}
              </AuthButton>
            ))}
          </div>
          <p className="mt-3 text-center text-[11px] text-muted-foreground/80">
            Klik untuk mengisi email dan password otomatis.
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
