"use client";

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert02Icon, Image01Icon } from "@hugeicons/core-free-icons"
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
import { DatePicker } from "@/components/shared/date-picker"
import { useCreateManualAttendance } from "@/features/attendance/hooks/use-attendance"
import {
  manualAttendanceSchema,
  type ManualAttendanceFormValues,
} from "@/features/attendance/schemas/manual-attendance.schema"
import { useEmployees } from "@/features/employees/hooks/use-employees"
import { getErrorMessage, getErrorField } from "@/lib/api-error"
import { getJakartaClockTime } from "@/lib/date"
import { cn } from "@/lib/utils"

const FORM_FIELDS = ["employeeId", "workDate", "time"] as const

export function ManualInputDialog({
  open,
  onOpenChange,
  workDate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Date currently shown on the daily attendance screen (YYYY-MM-DD). */
  workDate: string
}) {
  const createMutation = useCreateManualAttendance()
  const [formError, setFormError] = useState<string | null>(null)
  const employeesQuery = useEmployees({ status: "active" })
  const employees = employeesQuery.data?.items ?? []

  const form = useForm<ManualAttendanceFormValues>({
    resolver: zodResolver(manualAttendanceSchema),
    defaultValues: {
      employeeId: "",
      workDate,
      time: getJakartaClockTime(),
    },
  })

  useEffect(() => {
    if (!open) return

    setFormError(null)
    form.reset({
      employeeId: "",
      workDate,
      time: getJakartaClockTime(),
    })
  }, [form, open, workDate])

  const isPending = createMutation.isPending

  async function onSubmit(values: ManualAttendanceFormValues) {
    setFormError(null)

    try {
      const record = await createMutation.mutateAsync(values)
      toast.success(`Absensi manual tercatat untuk ${record.employeeName}.`)
      onOpenChange(false)
    } catch (error) {
      const field = getErrorField(error)
      const message = getErrorMessage(error)

      if (
        field &&
        FORM_FIELDS.includes(field as (typeof FORM_FIELDS)[number])
      ) {
        form.setError(field as keyof ManualAttendanceFormValues, { message })
        return
      }

      setFormError(message)
      toast.error(message)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Input absensi manual</DialogTitle>
          <DialogDescription>
            Tambahkan catatan check-in untuk karyawan yang lupa mengisi absensi.
            Catatan ditandai sebagai input manual dan tidak memiliki foto.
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
              <AlertTitle>Absensi tidak tersimpan</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <Field data-invalid={Boolean(form.formState.errors.employeeId)}>
            <FieldLabel htmlFor="employeeId">Karyawan</FieldLabel>
            <Controller
              control={form.control}
              name="employeeId"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="employeeId"
                    className="w-full"
                    aria-invalid={Boolean(form.formState.errors.employeeId)}
                  >
                    <SelectValue placeholder="Pilih karyawan aktif" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.fullName} ({employee.employeeCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[form.formState.errors.employeeId]} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr]">
            <Field data-invalid={Boolean(form.formState.errors.workDate)}>
              <FieldLabel>Tanggal kerja</FieldLabel>
              <Controller
                control={form.control}
                name="workDate"
                render={({ field }) => (
                  <DatePicker
                    value={field.value}
                    onChange={(value) =>
                      field.onChange(value ?? field.value)
                    }
                    disabled={isPending}
                    className={cn(
                      "w-full",
                      form.formState.errors.workDate &&
                        "border-destructive ring-destructive/20",
                    )}
                  />
                )}
              />
              <FieldError errors={[form.formState.errors.workDate]} />
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.time)}>
              <FieldLabel htmlFor="time">Jam check-in (WIB)</FieldLabel>
              <Input
                id="time"
                type="time"
                className="[&::-webkit-calendar-picker-indicator]:hidden"
                disabled={isPending}
                aria-invalid={Boolean(form.formState.errors.time)}
                {...form.register("time")}
              />
              <FieldError errors={[form.formState.errors.time]} />
            </Field>
          </div>

          <p className="flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
            <HugeiconsIcon
              icon={Image01Icon}
              size={15}
              strokeWidth={1.8}
              className="mt-0.5 shrink-0"
            />
            Input manual bersifat koreksi administratif. Karyawan tetap tidak
            dapat check-in ulang untuk hari yang sudah tercatat.
          </p>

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
              Simpan absensi
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
