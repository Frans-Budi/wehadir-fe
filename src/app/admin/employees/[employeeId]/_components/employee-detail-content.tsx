"use client";

import type { Route } from "next";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, ArrowLeft01Icon, Delete02Icon, File01Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useEmployeeDetail, useUpdateEmployee } from "@/features/employees/hooks/use-employees";
import {
  employeeSchema,
  type EmployeeFormValues,
} from "@/features/employees/schemas/employee.schema";
import { isWithinPath } from "@/lib/path";
import { isApiError, getErrorMessage, getErrorField } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { DeleteEmployeeDialog } from "./delete-employee-dialog";

const FORM_FIELDS = ["fullName", "email", "status"] as const;

export function EmployeeDetailContent() {
  const params = useParams<{ employeeId: string }>();
  const searchParams = useSearchParams();
  const employeeId = typeof params.employeeId === "string" ? params.employeeId : undefined;
  const query = useEmployeeDetail(employeeId);
  const fromParam = searchParams.get("from");
  const from: Route =
    fromParam && isWithinPath(fromParam, "/admin/employees")
      ? (fromParam as Route)
      : "/admin/employees";

  const employee = query.data;

  const updateMutation = useUpdateEmployee(employeeId ?? "");
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    values: {
      fullName: employee?.fullName ?? "",
      email: employee?.email ?? "",
      status: employee?.status ?? "active",
    },
  });

  useEffect(() => {
    setFormError(null);
  }, [employeeId]);

  async function onSubmit(values: EmployeeFormValues) {
    if (!employeeId) return;
    setFormError(null);

    try {
      const updated = await updateMutation.mutateAsync(values);
      toast.success(`Data ${updated.fullName} diperbarui.`);
    } catch (error) {
      const field = getErrorField(error);
      const message = getErrorMessage(error);

      if (field && FORM_FIELDS.includes(field as (typeof FORM_FIELDS)[number])) {
        form.setError(field as keyof EmployeeFormValues, { message });
        return;
      }

      setFormError(message);
      toast.error(message);
    }
  }

  const backLink = (
    <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
      <Link href={from}>
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.8} data-icon="inline-start" />
        Kembali ke daftar
      </Link>
    </Button>
  );

  return (
    <div className="space-y-6">
      {backLink}

      {query.isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-16 w-64 rounded-xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      ) : query.isError ? (
        isApiError(query.error) && query.error.status === 404 ? (
          <EmptyState
            icon={File01Icon}
            title="Karyawan tidak ditemukan"
            description="Data karyawan ini mungkin sudah tidak tersedia."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href={from}>Kembali ke daftar karyawan</Link>
              </Button>
            }
          />
        ) : (
          <ErrorState
            title="Detail karyawan tidak dapat dimuat"
            description={getErrorMessage(query.error)}
            onRetry={() => void query.refetch()}
          />
        )
      ) : (
        employee && (
          <>
            <PageHeader
              title="Data Karyawan"
              description="Perbarui data master. Perubahan langsung berlaku pada akun karyawan."
              actions={
                <Button
                  variant="outline"
                  onClick={() => setDeleteOpen(true)}
                  className="border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
                >
                  <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} data-icon="inline-start" />
                  Hapus karyawan
                </Button>
              }
            />

            <Card className="w-full gap-0 p-5 shadow-sm sm:p-6 lg:max-w-[65%]">
              <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
                {formError && (
                  <Alert variant="destructive">
                    <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
                    <AlertTitle>Data tidak tersimpan</AlertTitle>
                    <AlertDescription>{formError}</AlertDescription>
                  </Alert>
                )}

                <Field data-invalid={Boolean(form.formState.errors.fullName)}>
                  <FieldLabel htmlFor="detail-fullName">
                    Nama lengkap{" "}
                    <span aria-hidden="true" className="text-destructive">
                      *
                    </span>
                  </FieldLabel>
                  <Input
                    id="detail-fullName"
                    autoComplete="off"
                    aria-invalid={Boolean(form.formState.errors.fullName)}
                    disabled={updateMutation.isPending}
                    {...form.register("fullName")}
                  />
                  <FieldError errors={[form.formState.errors.fullName]} />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={Boolean(form.formState.errors.email)}>
                    <FieldLabel htmlFor="detail-email">
                      Email{" "}
                      <span aria-hidden="true" className="text-destructive">
                        *
                      </span>
                    </FieldLabel>
                    <Input
                      id="detail-email"
                      type="email"
                      inputMode="email"
                      autoComplete="off"
                      aria-invalid={Boolean(form.formState.errors.email)}
                      disabled={updateMutation.isPending}
                      {...form.register("email")}
                    />
                    <FieldError errors={[form.formState.errors.email]} />
                  </Field>

                  <Field data-invalid={Boolean(form.formState.errors.status)}>
                    <FieldLabel htmlFor="detail-status">Status</FieldLabel>
                    <Controller
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={updateMutation.isPending}
                        >
                          <SelectTrigger
                            id="detail-status"
                            className={cn("w-full")}
                            aria-invalid={Boolean(form.formState.errors.status)}
                          >
                            <SelectValue placeholder="Pilih status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Aktif</SelectItem>
                            <SelectItem value="inactive">Nonaktif</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError errors={[form.formState.errors.status]} />
                  </Field>
                </div>

                <p className="rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                  Menonaktifkan karyawan akan memblokir login, tetapi seluruh riwayat absensi tetap
                  tersimpan dan dapat ditinjau HR.
                </p>

                <div className="flex justify-end">
                  <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending && <Spinner className="size-4" />}
                    Simpan perubahan
                  </Button>
                </div>
              </form>
            </Card>

            <DeleteEmployeeDialog
              employee={employee}
              open={deleteOpen}
              onOpenChange={setDeleteOpen}
              redirectTo={from}
            />
          </>
        )
      )}
    </div>
  );
}
