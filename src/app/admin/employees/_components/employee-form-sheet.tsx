"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCreateEmployee } from "@/features/employees/hooks/use-employees";
import {
  employeeSchema,
  type EmployeeFormValues,
} from "@/features/employees/schemas/employee.schema";
import { getErrorMessage, getErrorField } from "@/lib/api-error";

const FORM_FIELDS = ["fullName", "email", "status"] as const;

export function EmployeeFormSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const createMutation = useCreateEmployee();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: { fullName: "", email: "", status: "active" },
  });

  useEffect(() => {
    if (!open) return;

    setFormError(null);
    form.reset({ fullName: "", email: "", status: "active" });
  }, [form, open]);

  const isPending = createMutation.isPending;

  async function onSubmit(values: EmployeeFormValues) {
    setFormError(null);

    try {
      const employee = await createMutation.mutateAsync(values);
      toast.success(`Karyawan baru ditambahkan: ${employee.fullName}.`);
      onOpenChange(false);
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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={isMobile ? "bottom" : "right"}>
        <SheetHeader className="pr-14">
          <SheetTitle>Tambah karyawan</SheetTitle>
          <SheetDescription>
            Buat data master karyawan. Akun login dikelola terpisah oleh backend.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-4">
            {formError && (
              <Alert variant="destructive">
                <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
                <AlertTitle>Data tidak tersimpan</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <Field data-invalid={Boolean(form.formState.errors.fullName)}>
              <FieldLabel htmlFor="sheet-fullName">Nama lengkap</FieldLabel>
              <Input
                id="sheet-fullName"
                placeholder="Nama karyawan"
                autoComplete="off"
                aria-invalid={Boolean(form.formState.errors.fullName)}
                disabled={isPending}
                {...form.register("fullName")}
              />
              <FieldError errors={[form.formState.errors.fullName]} />
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.email)}>
              <FieldLabel htmlFor="sheet-email">Email</FieldLabel>
              <Input
                id="sheet-email"
                type="email"
                inputMode="email"
                placeholder="nama@perusahaan.test"
                autoComplete="off"
                aria-invalid={Boolean(form.formState.errors.email)}
                disabled={isPending}
                {...form.register("email")}
              />
              <FieldError errors={[form.formState.errors.email]} />
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.status)}>
              <FieldLabel htmlFor="sheet-status">Status</FieldLabel>
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={isPending}>
                    <SelectTrigger
                      id="sheet-status"
                      className="w-full"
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

            <p className="rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
              Karyawan diidentifikasi lewat ID unik, bukan kode. ID langsung dipakai pada alamat
              halaman detail.
            </p>
          </div>

          <SheetFooter className="mt-0 flex-row justify-end gap-2 border-t px-6 py-4">
            <SheetClose asChild>
              <Button type="button" variant="outline" disabled={isPending}>
                Batal
              </Button>
            </SheetClose>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner className="size-4" />}
              Tambah karyawan
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
