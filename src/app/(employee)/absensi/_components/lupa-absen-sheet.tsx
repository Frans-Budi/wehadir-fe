"use client";

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Alert02Icon,
  Login03Icon,
  Logout03Icon,
  Time04Icon,
} from "@hugeicons/core-free-icons"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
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
import { useSubmitCorrection } from "@/features/attendance/hooks/use-attendance"
import {
  lupaAbsenSchema,
  type LupaAbsenFormValues,
} from "@/features/attendance/schemas/lupa-absen.schema"
import { getErrorMessage, getErrorField } from "@/lib/api-error"
import { getJakartaClockTime, getJakartaDateString } from "@/lib/date"
import { cn } from "@/lib/utils"

const FORM_FIELDS = ["workDate", "time", "type", "reason"] as const

/**
 * Bottom sheet for the "Kamu lupa absen?" flow: the employee asserts the date,
 * time, and missed clock type; HR then approves or rejects the correction.
 */
export function LupaAbsenSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const submitMutation = useSubmitCorrection()
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<LupaAbsenFormValues>({
    resolver: zodResolver(lupaAbsenSchema),
    defaultValues: {
      workDate: getJakartaDateString(),
      time: getJakartaClockTime(),
      type: "clock_in",
      reason: "",
    },
  })

  useEffect(() => {
    if (!open) return

    setFormError(null)
    form.reset({
      workDate: getJakartaDateString(),
      time: getJakartaClockTime(),
      type: "clock_in",
      reason: "",
    })
  }, [form, open])

  const isPending = submitMutation.isPending

  async function onSubmit(values: LupaAbsenFormValues) {
    setFormError(null)

    try {
      await submitMutation.mutateAsync(values)
      toast.success(
        "Pengajuan lupa absen terkirim. Menunggu persetujuan HR.",
      )
      onOpenChange(false)
    } catch (error) {
      const field = getErrorField(error)
      const message = getErrorMessage(error)

      if (
        field &&
        FORM_FIELDS.includes(field as (typeof FORM_FIELDS)[number])
      ) {
        form.setError(field as keyof LupaAbsenFormValues, { message })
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
              <span className="flex size-8 items-center justify-center rounded-xl bg-warning/15 text-warning-foreground dark:text-warning">
                <HugeiconsIcon icon={Time04Icon} size={18} strokeWidth={1.8} />
              </span>
              Ajukan Lupa Absen
            </SheetTitle>
            <SheetDescription>
              Ajukan koreksi untuk hari di mana kamu lupa clock in atau clock
              out. Pengajuan akan ditinjau oleh HR.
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

            <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr]">
              <Field data-invalid={Boolean(form.formState.errors.workDate)}>
                <FieldLabel>Tanggal Absen</FieldLabel>
                <Controller
                  control={form.control}
                  name="workDate"
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onChange={(value) => field.onChange(value ?? field.value)}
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
                <FieldLabel htmlFor="correctionTime">Waktu Absen (WIB)</FieldLabel>
                <Input
                  id="correctionTime"
                  type="time"
                  className="[&::-webkit-calendar-picker-indicator]:hidden"
                  disabled={isPending}
                  aria-invalid={Boolean(form.formState.errors.time)}
                  {...form.register("time")}
                />
                <FieldError errors={[form.formState.errors.time]} />
              </Field>
            </div>

            <Field data-invalid={Boolean(form.formState.errors.type)}>
              <FieldLabel htmlFor="correctionType">Tipe Absen</FieldLabel>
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
                      id="correctionType"
                      className="w-full"
                      aria-invalid={Boolean(form.formState.errors.type)}
                    >
                      <SelectValue placeholder="Pilih tipe absen" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clock_in">
                        <span className="flex items-center gap-2">
                          <HugeiconsIcon
                            icon={Login03Icon}
                            size={16}
                            strokeWidth={1.8}
                          />
                          Clock In — jam masuk
                        </span>
                      </SelectItem>
                      <SelectItem value="clock_out">
                        <span className="flex items-center gap-2">
                          <HugeiconsIcon
                            icon={Logout03Icon}
                            size={16}
                            strokeWidth={1.8}
                          />
                          Clock Out — jam pulang
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError errors={[form.formState.errors.type]} />
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.reason)}>
              <FieldLabel htmlFor="correctionReason">Alasan</FieldLabel>
              <Textarea
                id="correctionReason"
                placeholder="Contoh: Langsung meeting dengan klien di luar kota sehingga lupa clock in dari ponsel."
                rows={3}
                disabled={isPending}
                aria-invalid={Boolean(form.formState.errors.reason)}
                {...form.register("reason")}
              />
              <FieldError errors={[form.formState.errors.reason]} />
            </Field>

            <p className="rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
              Waktu yang kamu tulis hanya pengajuan koreksi. Keputusan akhir
              tetap ditentukan HR berdasarkan catatan server.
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
