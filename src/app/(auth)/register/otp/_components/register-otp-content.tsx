"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { FieldError, FieldGroup } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { BrandMark } from "@/components/shared/brand-mark";
import { FullPageLoader } from "@/components/shared/full-page-loader";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { getErrorMessage, getErrorField } from "@/lib/api-error";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  verifyEmailSchema,
  type VerifyEmailFormValues,
} from "@/features/auth/schemas/verify-email.schema";
import { getRoleHome } from "@/features/auth/lib/redirects";
import { AuthButton, AuthFormError } from "../../../_components/auth-form";
import { AuthInlineAction } from "../../../_components/auth-inline-action";
import type { RegistrationFlowState } from "../../../_components/registration-flow";
import {
  clearRegistrationDraft,
  clearRegistrationFlow,
  readRegistrationFlow,
  saveRegistrationFlow,
} from "../../../_components/registration-storage";

export function RegisterOtpContent() {
  const router = useRouter();
  const { verifyEmail, verifyPending, resendVerification, resendPending } =
    useAuth();

  const [flow, setFlow] = useState<RegistrationFlowState | null | undefined>(
    undefined,
  );
  const [error, setError] = useState<string | null>(null);

  const form = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { code: "" },
  });

  useEffect(() => {
    const stored = readRegistrationFlow();

    if (!stored) {
      router.replace("/register");
      setFlow(null);
      return;
    }

    setFlow(stored);
  }, [router]);

  if (flow === undefined || flow === null) {
    return <FullPageLoader label="Memuat verifikasi…" />;
  }

  const challenge = flow.challenge;
  const draft = flow.draft;

  async function onSubmit(values: VerifyEmailFormValues) {
    setError(null);

    try {
      const user = await verifyEmail({
        verificationId: challenge.verificationId,
        code: values.code,
      });

      clearRegistrationFlow();
      clearRegistrationDraft();
      toast.success(`Email terverifikasi. Selamat datang, ${user.name}.`);
      router.replace(getRoleHome(user.role));
    } catch (verifyError) {
      const message = getErrorMessage(
        verifyError,
        "Kode verifikasi tidak dapat diverifikasi.",
      );

      if (getErrorField(verifyError) === "code") {
        form.setError("code", { message });
      } else {
        setError(message);
      }

      toast.error(message);
    }
  }

  async function onResend() {
    if (!flow) return;

    setError(null);

    try {
      const nextChallenge = await resendVerification(
        challenge.verificationId,
      );
      const nextFlow: RegistrationFlowState = {
        ...flow,
        challenge: nextChallenge,
      };
      setFlow(nextFlow);
      saveRegistrationFlow(nextFlow);
      form.reset({ code: "" });
      toast.success("Kode verifikasi baru dikirim.");
    } catch (resendError) {
      const message = getErrorMessage(
        resendError,
        "Tidak dapat mengirim ulang kode.",
      );
      setError(message);
      toast.error(message);
    }
  }

  function editRegistration() {
    router.push("/register");
  }

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-background px-5 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#19335a_0%,#0e6b50_100%)] text-white shadow-lg shadow-brand-navy/20">
            <BrandMark monochrome className="h-7 w-auto" />
          </div>

          <h1 className="mt-6 text-[28px] sm:text-[32px]">
            Verifikasi pendaftaran
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Kode 4 digit dikirim ke email{" "}
            <span className="font-medium text-foreground">{challenge.email}</span>
            .
          </p>
          {draft.companyName && (
            <p className="mt-1 text-xs text-muted-foreground">
              Perusahaan: {draft.companyName}
            </p>
          )}
        </div>

        {error && <AuthFormError title="Verifikasi gagal" message={error} />}

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-8">
          <FieldGroup className="gap-4">
            <Controller
              name="code"
              control={form.control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col items-center gap-2">
                  <InputOTP
                    maxLength={4}
                    pattern={REGEXP_ONLY_DIGITS}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={verifyPending}
                    autoFocus
                    aria-label="Kode verifikasi 4 digit"
                    aria-invalid={fieldState.invalid}
                    containerClassName="justify-center"
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 4 }, (_, index) => (
                        <InputOTPSlot
                          key={index}
                          index={index}
                          className={
                            fieldState.invalid ? "border-destructive" : undefined
                          }
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </div>
              )}
            />

            <AuthButton type="submit" size="lg" disabled={verifyPending}>
              {verifyPending ? (
                <>
                  <Spinner className="size-4" />
                  Memverifikasi…
                </>
              ) : (
                "Verifikasi & aktifkan"
              )}
            </AuthButton>
          </FieldGroup>
        </form>

        <div className="mt-5 flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            onClick={editRegistration}
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-emerald/30 focus-visible:outline-none"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={1.8} />
            Ubah data
          </button>
          <AuthInlineAction onClick={onResend} disabled={resendPending}>
            {resendPending ? "Mengirim…" : "Kirim ulang kode"}
          </AuthInlineAction>
        </div>

        {challenge.demoCode && (
          <p className="mt-8 text-center text-xs text-muted-foreground">
            Mode demo · kode:{" "}
            <span className="font-mono text-sm font-semibold tracking-[0.2em] text-foreground">
              {challenge.demoCode}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
