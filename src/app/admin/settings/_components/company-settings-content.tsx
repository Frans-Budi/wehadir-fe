"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useCompany, useUpdateCompany } from "@/features/company/hooks/use-company";
import { companySchema, type CompanyFormValues } from "@/features/company/schemas/company.schema";
import { getErrorMessage, getErrorField } from "@/lib/api-error";
import { getInitials } from "@/lib/utils";

const FORM_FIELDS = ["name", "address"] as const;

export function CompanySettingsContent() {
  const query = useCompany();
  const company = query.data;
  const updateMutation = useUpdateCompany();
  const [formError, setFormError] = useState<string | null>(null);

  // `values` keeps the form synced with the fetched company data (pre-fill on
  // load, refresh after save) without an effect + reset.
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    values: {
      name: company?.name ?? "",
      address: company?.address ?? "",
    },
  });

  async function onSubmit(values: CompanyFormValues) {
    setFormError(null);

    try {
      const updated = await updateMutation.mutateAsync(values);
      toast.success(`Profil ${updated.name} tersimpan.`);
    } catch (error) {
      const field = getErrorField(error);
      const message = getErrorMessage(error);

      if (field && FORM_FIELDS.includes(field as (typeof FORM_FIELDS)[number])) {
        form.setError(field as keyof CompanyFormValues, { message });
        return;
      }

      setFormError(message);
      toast.error(message);
    }
  }

  const isPending = updateMutation.isPending;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Perusahaan"
        description="Kelola nama dan alamat perusahaan yang tampil di seluruh aplikasi."
      />

      {query.isPending && !company ? (
        <Skeleton className="h-90 w-full rounded-2xl lg:max-w-[65%]" />
      ) : query.isError ? (
        <ErrorState
          title="Data perusahaan tidak dapat dimuat"
          description={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : (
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
                {company ? getInitials(company.name) : "—"}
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
                disabled={isPending || !company}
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
                disabled={isPending || !company}
                aria-invalid={Boolean(form.formState.errors.address)}
                {...form.register("address")}
              />
              <FieldError errors={[form.formState.errors.address]} />
            </Field>

            <div className="flex justify-end">
              <Button type="submit" disabled={isPending || !company}>
                {isPending && <Spinner className="size-4" />}
                Simpan perubahan
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
