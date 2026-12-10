"use client";

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert02Icon } from "@hugeicons/core-free-icons"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { getErrorMessage, getErrorField } from "@/lib/api-error"
import type { Employee } from "@/types/models"
import {
  useCreateEmployee,
  useUpdateEmployee,
} from "@/features/employees/hooks/use-employees"
import {
  employeeSchema,
  type EmployeeFormValues,
} from "@/features/employees/schemas/employee.schema"

const FORM_FIELDS = ["employeeCode", "fullName", "email", "status"] as const

export function EmployeeFormDialog({
  open,
  onOpenChange,
  employee,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: Employee | null
}) {
  const createMutation = useCreateEmployee()
  const updateMutation = useUpdateEmployee(employee?.id ?? "")
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      employeeCode: "",
      fullName: "",
      email: "",
      status: "active",
    },
  })

  useEffect(() => {
    if (!open) return

    setFormError(null)
    form.reset(
      employee
        ? {
            employeeCode: employee.employeeCode,
            fullName: employee.fullName,
            email: employee.email,
            status: employee.status,
          }
        : {
            employeeCode: "",
            fullName: "",
            email: "",
            status: "active",
          },
    )
  }, [employee, form, open])

  const isPending = createMutation.isPending || updateMutation.isPending

  async function onSubmit(values: EmployeeFormValues) {
    setFormError(null)

    try {
      if (employee) {
        await updateMutation.mutateAsync(values)
        toast.success("Data karyawan diperbarui.")
      } else {
        await createMutation.mutateAsync(values)
        toast.success("Karyawan baru ditambahkan.")
      }
      onOpenChange(false)
    } catch (error) {
      const field = getErrorField(error)
      const message = getErrorMessage(error)

      if (
        field &&
        FORM_FIELDS.includes(field as (typeof FORM_FIELDS)[number])
      ) {
        form.setError(field as keyof EmployeeFormValues, { message })
        return
      }

      setFormError(message)
      toast.error(message)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {employee ? "Edit karyawan" : "Tambah karyawan"}
          </DialogTitle>
          <DialogDescription>
            {employee
              ? "Perbarui data master. Perubahan langsung berlaku pada akun karyawan."
              : "Buat data master karyawan. Akun login dikelola terpisah oleh backend."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          {formError && (
            <Alert variant="destructive">
              <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
              <AlertTitle>Data tidak tersimpan</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <FieldGroup className="gap-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr]">
              <Field
                data-invalid={Boolean(form.formState.errors.employeeCode)}
              >
                <FieldLabel htmlFor="employeeCode">Kode karyawan</FieldLabel>
                <Input
                  id="employeeCode"
                  placeholder="EMP-007"
                  autoComplete="off"
                  aria-invalid={Boolean(form.formState.errors.employeeCode)}
                  disabled={isPending}
                  className="font-mono"
                  {...form.register("employeeCode")}
                />
                <FieldError errors={[form.formState.errors.employeeCode]} />
              </Field>

              <Field data-invalid={Boolean(form.formState.errors.status)}>
                <FieldLabel htmlFor="status">Status</FieldLabel>
                <Controller
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isPending}
                    >
                      <SelectTrigger
                        id="status"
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
            </div>

            <Field data-invalid={Boolean(form.formState.errors.fullName)}>
              <FieldLabel htmlFor="fullName">Nama lengkap</FieldLabel>
              <Input
                id="fullName"
                placeholder="Nama karyawan"
                autoComplete="off"
                aria-invalid={Boolean(form.formState.errors.fullName)}
                disabled={isPending}
                {...form.register("fullName")}
              />
              <FieldError errors={[form.formState.errors.fullName]} />
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.email)}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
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

            {employee && (
              <p className="rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                Menonaktifkan karyawan akan memblokir login, tetapi seluruh
                riwayat absensi tetap tersimpan dan dapat ditinjau HR.
              </p>
            )}
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner className="size-4" />}
              {employee ? "Simpan perubahan" : "Tambah karyawan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
