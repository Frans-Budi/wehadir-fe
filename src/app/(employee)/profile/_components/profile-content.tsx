"use client";

import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert02Icon } from "@hugeicons/core-free-icons"
import { PageHeader } from "@/components/shared/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { authApi, authKeys } from "@/features/auth/api/auth-api"
import { writeAuthSnapshot } from "@/lib/auth-snapshot"
import { getErrorMessage, getErrorField } from "@/lib/api-error"
import { cn, getInitials } from "@/lib/utils"
import { z } from "zod"

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
})

type ProfileFormValues = z.infer<typeof profileSchema>

export function ProfileContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: (input: ProfileFormValues) => authApi.updateProfile(input),
    onSuccess: (response) => {
      writeAuthSnapshot(response.user);
      queryClient.setQueryData(authKeys.me, response);
    },
  });

  // `values` keeps the form synced with the cached user: it pre-fills on
  // mount and refreshes after a successful save, without an effect + reset
  // (which races field registration when the user is already available).
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? "" },
  });

  async function onSubmit(values: ProfileFormValues) {
    setFormError(null);

    try {
      const response = await updateMutation.mutateAsync(values);
      toast.success(`Profil diperbarui. Halo, ${response.user.name}.`);
    } catch (error) {
      const field = getErrorField(error);
      const message = getErrorMessage(error);

      if (field === "name") {
        form.setError("name", { message });
        return;
      }

      setFormError(message);
      toast.error(message);
    }
  }

  if (!user) return null;

  const isPending = updateMutation.isPending;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil Akun"
        description="Kelola data akun karyawan dan lihat informasi keterhubungan akunmu."
      />

      <Card className="gap-0 p-5 shadow-sm sm:p-6">
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          {formError && (
            <Alert variant="destructive">
              <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
              <AlertTitle>Profil tidak tersimpan</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <div className="flex items-center gap-4">
            <span
              className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-lg font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] bg-[linear-gradient(145deg,#19335a_0%,#0e6b50_100%)]"
              aria-hidden="true"
            >
              {getInitials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="truncate text-sm text-muted-foreground">
                {user.email}
              </p>
              <p className="mt-0.5 text-xs text-brand-emerald">Karyawan</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(form.formState.errors.name)}>
              <FieldLabel htmlFor="profileName">
                Nama <span aria-hidden="true" className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="profileName"
                autoComplete="name"
                disabled={isPending}
                aria-invalid={Boolean(form.formState.errors.name)}
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="profileEmail">Email</FieldLabel>
              <Input
                id="profileEmail"
                value={user.email}
                disabled
                readOnly
                className={cn("text-muted-foreground")}
              />
              <p className="text-xs text-muted-foreground">
                Email tidak dapat diubah pada demo ini.
              </p>
            </Field>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner className="size-4" />}
              Simpan
            </Button>
          </div>
        </form>
      </Card>

      <Card className="gap-0 p-5 shadow-sm sm:p-6">
        <h2 className="font-semibold tracking-tight">Informasi Karyawan</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Data ini dihubungkan oleh admin dan muncul pada catatan absensimu.
        </p>

        <dl className="mt-4 divide-y text-sm">
          <div className="flex items-start justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Kode Karyawan</dt>
            <dd className="font-mono text-right">
              {user.employeeCode ?? "—"}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Perusahaan</dt>
            <dd className="text-right font-medium">
              {user.companyName ?? "—"}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Peran</dt>
            <dd className="text-right">Karyawan</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
