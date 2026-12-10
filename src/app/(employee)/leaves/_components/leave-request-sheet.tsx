"use client";

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Alert02Icon,
  CalendarOffIcon,
  Calendar03Icon,
} from "@hugeicons/core-free-icons"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { DatePicker } from "@/components/shared/date-picker"
import { useCreateLeave } from "@/features/leaves/hooks/use-leaves"
import {
  leaveRequestSchema,
  type LeaveRequestFormValues,
} from "@/features/leaves/schemas/leave-request.schema"
import { getErrorMessage, getErrorField } from "@/lib/api-error"
import { getJakartaDateString } from "@/lib/date"
import { cn } from "@/lib/utils"

const FORM_FIELDS = ["type", "startDate", "endDate", "reason"] as const

const TYPE_OPTIONS = [
  { value: "cuti", label: "Cuti" },
  { value: "izin", label: "Izin" },
  { value: "sakit", label: "Sakit" },
] as const

/** Bottom sheet for submitting a new cuti/izin/sakit request. */
export function LeaveRequestSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createMutation = useCreateLeave()
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<LeaveRequestFormValues>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: {
      type: "cuti",
      startDate: getJakartaDateString(),
      endDate: getJakartaDateString(),
      reason: "",
    },
  })

  useEffect(() => {
    if (!open) return

    setFormError(null)
    form.reset({
      type: "cuti",
      startDate: getJakartaDateString(),
      endDate: getJakartaDateString(),
      reason: "",
    })
  }, [form, open])

  const isPending = createMutation.isPending

  async function onSubmit(values: LeaveRequestFormValues) {
    setFormError(null)

    try {
      const leave = await createMutation.mutateAsync(values)
      toast.success(
        `Pengajuan ${leave.type === "cuti" ? "cuti" : leave.type} terkirim. Menunggu persetujuan HR.`,
      )
      onOpenChange(false)
    } catch (error) {
      const field = getErrorField(error)
      const message = getErrorMessage(error)

      if (
        field &&
        FORM_FIELDS.includes(field as (typeof FORM_FIELDS)[number])
      ) {
        form.setError(field as keyof LeaveRequestFormValues, { message })
        return
      }

      setFormError(message)
      toast.error(message)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[92svh] max-w-lg gap-0 rounded-t-3xl border-t px-0"
      >
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex min-h-0 flex-col"
        >
          <SheetHeader className="pb-4 pr-14">
            <SheetTitle className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <HugeiconsIcon
                  icon={CalendarOffIcon}
                  size={18}
                  strokeWidth={1.8}
                />
              </span>
              Ajukan Cuti & Izin
            </SheetTitle>
            <SheetDescription>
              Ajukan cuti tahunan, izin, atau sakit. Rentang tanggal inklusif
              dan berlaku di zona Asia/Jakarta.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 space-y-4 overflow-y-auto px-6 pb-2">
            {formError && (
              <Alert variant="destructive">
                <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
                <AlertTitle>Pengajuan gagal dikirim</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <Field data-invalid={Boolean(form.formState.errors.type)}>
              <FieldLabel htmlFor="leaveType">Tipe Pengajuan</FieldLabel>
              <Controller
                control={form.control}
                name="type"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isPending}
                  >
                    <SelectTrigger
                      id="leaveType"
                      className="w-full"
                      aria-invalid={Boolean(form.formState.errors.type)}
                    >
                      <SelectValue placeholder="Pilih tipe pengajuan" />
                    </SelectTrigger>
                    <SelectContent>
                      {TYPE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError errors={[form.formState.errors.type]} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(form.formState.errors.startDate)}>
                <FieldLabel>Tanggal Mulai</FieldLabel>
                <Controller
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onChange={(value) => field.onChange(value ?? field.value)}
                      disabled={isPending}
                      className={cn(
                        "w-full",
                        form.formState.errors.startDate &&
                          "border-destructive ring-destructive/20",
                      )}
                    />
                  )}
                />
                <FieldError errors={[form.formState.errors.startDate]} />
              </Field>

              <Field data-invalid={Boolean(form.formState.errors.endDate)}>
                <FieldLabel>Tanggal Selesai</FieldLabel>
                <Controller
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onChange={(value) => field.onChange(value ?? field.value)}
                      disabled={isPending}
                      className={cn(
                        "w-full",
                        form.formState.errors.endDate &&
                          "border-destructive ring-destructive/20",
                      )}
                    />
                  )}
                />
                <FieldError errors={[form.formState.errors.endDate]} />
              </Field>
            </div>

            <Field data-invalid={Boolean(form.formState.errors.reason)}>
              <FieldLabel htmlFor="leaveReason">Alasan</FieldLabel>
              <Textarea
                id="leaveReason"
                placeholder="Contoh: Acara pernikahan keluarga di luar kota."
                rows={3}
                disabled={isPending}
                aria-invalid={Boolean(form.formState.errors.reason)}
                {...form.register("reason")}
              />
              <FieldError errors={[form.formState.errors.reason]} />
            </Field>

            <p className="flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
              <HugeiconsIcon
                icon={Calendar03Icon}
                size={15}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0"
              />
              Pengajuan yang disetujui akan mengurangi hitungan &quot;belum
              hadir&quot; pada rekap harian perusahaan.
            </p>
          </div>

          <SheetFooter className="mt-2 flex-row items-center justify-end gap-2 pt-2">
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
              Ajukan
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
