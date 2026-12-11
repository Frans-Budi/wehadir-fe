"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { FieldInfo } from "@/components/shared/field-info";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useCompany, useUpdateCompany } from "@/features/company/hooks/use-company";
import {
  companyOperationalSchema,
  companyProfileSchema,
  type CompanyOperationalFormValues,
  type CompanyProfileFormValues,
} from "@/features/company/schemas/company.schema";
import { getErrorMessage, getErrorField } from "@/lib/api-error";
import { getInitials } from "@/lib/utils";
import type { Company } from "@/types/models";

const PROFILE_FIELDS = ["name", "address"] as const;
const OPERATIONAL_FIELDS = ["workStartTime", "workEndTime", "lateToleranceMinutes"] as const;

export function CompanySettingsContent() {
  const query = useCompany();
  const company = query.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Perusahaan"
        description="Kelola profil perusahaan serta aturan jam kerja yang dipakai untuk absensi."
      />

      {query.isPending && !company ? (
        <div className="space-y-5">
          <Skeleton className="h-10 w-56 rounded-2xl" />
          <Skeleton className="h-90 w-full rounded-2xl lg:max-w-[65%]" />
        </div>
      ) : query.isError ? (
        <ErrorState
          title="Data perusahaan tidak dapat dimuat"
          description={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : company ? (
        <Tabs defaultValue="profile" className="gap-5">
          <TabsList className="h-10">
            <TabsTrigger value="profile" className="px-4">
              Profil
            </TabsTrigger>
            <TabsTrigger value="operational" className="px-4">
              Operasional
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <ProfileSettingsForm company={company} />
          </TabsContent>

          <TabsContent value="operational">
            <OperationalSettingsForm company={company} />
          </TabsContent>
        </Tabs>
      ) : null}
    </div>
  );
}

function ProfileSettingsForm({ company }: { company: Company }) {
  const updateMutation = useUpdateCompany();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<CompanyProfileFormValues>({
    resolver: zodResolver(companyProfileSchema),
    values: {
      name: company.name,
      address: company.address ?? "",
    },
  });

  async function onSubmit(values: CompanyProfileFormValues) {
    setFormError(null);

    try {
      const updated = await updateMutation.mutateAsync(values);
      toast.success(`Profil ${updated.name} tersimpan.`);
    } catch (error) {
      const field = getErrorField(error);
      const message = getErrorMessage(error);

      if (field && PROFILE_FIELDS.includes(field as (typeof PROFILE_FIELDS)[number])) {
        form.setError(field as keyof CompanyProfileFormValues, { message });
        return;
      }

      setFormError(message);
      toast.error(message);
    }
  }

  const isPending = updateMutation.isPending;

  return (
    <Card className="w-full gap-0 p-5 shadow-sm sm:p-6 lg:max-w-[65%]">
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
        {formError && (
          <Alert variant="destructive">
            <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
            <AlertTitle>Data tidak tersimpan</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <div className="flex items-center gap-4">
          <span
            className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-lg font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] bg-[linear-gradient(145deg,#19335a_0%,#0e6b50_100%)]"
            aria-hidden="true"
          >
            {getInitials(company.name)}
          </span>
          <p className="text-sm text-muted-foreground">
            Nama perusahaan langsung tampil pada sidebar dan header setelah disimpan.
          </p>
        </div>

        <Field data-invalid={Boolean(form.formState.errors.name)}>
          <FieldLabel htmlFor="companyName">
            Nama Perusahaan{" "}
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          </FieldLabel>
          <Input
            id="companyName"
            placeholder="PT Nusantara Digital"
            autoComplete="organization"
            disabled={isPending}
            aria-invalid={Boolean(form.formState.errors.name)}
            {...form.register("name")}
          />
          <FieldError errors={[form.formState.errors.name]} />
        </Field>

        <Field data-invalid={Boolean(form.formState.errors.address)}>
          <FieldLabel htmlFor="companyAddress">Alamat</FieldLabel>
          <Textarea
            id="companyAddress"
            placeholder="Alamat lengkap perusahaan"
            rows={3}
            autoComplete="street-address"
            disabled={isPending}
            aria-invalid={Boolean(form.formState.errors.address)}
            {...form.register("address")}
          />
          <FieldError errors={[form.formState.errors.address]} />
        </Field>

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner className="size-4" />}
            Simpan perubahan
          </Button>
        </div>
      </form>
    </Card>
  );
}

function OperationalSettingsForm({ company }: { company: Company }) {
  const updateMutation = useUpdateCompany();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<CompanyOperationalFormValues>({
    resolver: zodResolver(companyOperationalSchema),
    values: {
      workStartTime: company.workStartTime,
      workEndTime: company.workEndTime,
      lateToleranceMinutes:
        company.lateToleranceMinutes === null ? "" : String(company.lateToleranceMinutes),
    },
  });

  async function onSubmit(values: CompanyOperationalFormValues) {
    setFormError(null);

    try {
      const tolerance = values.lateToleranceMinutes.trim();

      await updateMutation.mutateAsync({
        workStartTime: values.workStartTime,
        workEndTime: values.workEndTime,
        lateToleranceMinutes: tolerance === "" ? null : Number(tolerance),
      });
      toast.success("Pengaturan operasional tersimpan.");
    } catch (error) {
      const field = getErrorField(error);
      const message = getErrorMessage(error);

      if (field && OPERATIONAL_FIELDS.includes(field as (typeof OPERATIONAL_FIELDS)[number])) {
        form.setError(field as keyof CompanyOperationalFormValues, { message });
        return;
      }

      setFormError(message);
      toast.error(message);
    }
  }

  const isPending = updateMutation.isPending;

  return (
    <Card className="w-full gap-0 p-5 shadow-sm sm:p-6 lg:max-w-[65%]">
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
        {formError && (
          <Alert variant="destructive">
            <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
            <AlertTitle>Data tidak tersimpan</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={Boolean(form.formState.errors.workStartTime)}>
            <div className="flex items-center gap-1.5">
              <FieldLabel htmlFor="workStartTime">Jam Masuk</FieldLabel>
              <FieldInfo label="Penjelasan jam masuk">
                Clock in dibuka 1 jam sebelum jam masuk.
              </FieldInfo>
            </div>
            <Input
              id="workStartTime"
              type="time"
              step={60}
              autoComplete="off"
              disabled={isPending}
              aria-invalid={Boolean(form.formState.errors.workStartTime)}
              {...form.register("workStartTime")}
            />
            <FieldError errors={[form.formState.errors.workStartTime]} />
          </Field>

          <Field data-invalid={Boolean(form.formState.errors.workEndTime)}>
            <div className="flex items-center gap-1.5">
              <FieldLabel htmlFor="workEndTime">Jam Keluar</FieldLabel>
              <FieldInfo label="Penjelasan jam keluar">
                Clock out dibuka pada jam keluar sampai 1 jam setelahnya.
              </FieldInfo>
            </div>
            <Input
              id="workEndTime"
              type="time"
              step={60}
              autoComplete="off"
              disabled={isPending}
              aria-invalid={Boolean(form.formState.errors.workEndTime)}
              {...form.register("workEndTime")}
            />
            <FieldError errors={[form.formState.errors.workEndTime]} />
          </Field>

          <Field data-invalid={Boolean(form.formState.errors.lateToleranceMinutes)}>
            <div className="flex items-center gap-1.5">
              <FieldLabel htmlFor="lateToleranceMinutes">Toleransi Terlambat (Menit)</FieldLabel>
              <FieldInfo label="Penjelasan toleransi terlambat">
                Kosongkan jika tidak ada toleransi. Tanpa toleransi, check-in setelah jam masuk
                dihitung terlambat.
              </FieldInfo>
            </div>
            <Input
              id="lateToleranceMinutes"
              type="number"
              inputMode="numeric"
              min={0}
              max={180}
              step={1}
              placeholder="0"
              autoComplete="off"
              disabled={isPending}
              aria-invalid={Boolean(form.formState.errors.lateToleranceMinutes)}
              {...form.register("lateToleranceMinutes")}
            />
            <FieldError errors={[form.formState.errors.lateToleranceMinutes]} />
          </Field>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner className="size-4" />}
            Simpan perubahan
          </Button>
        </div>
      </form>
    </Card>
  );
}
