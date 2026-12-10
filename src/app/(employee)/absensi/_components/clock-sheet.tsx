"use client";

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  Login03Icon,
  Logout03Icon,
} from "@hugeicons/core-free-icons"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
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
import { ClockPhotoInput } from "./clock-photo-input"
import {
  useCheckIn,
  useCheckOut,
  useTodayAttendance,
} from "@/features/attendance/hooks/use-attendance"
import {
  clockSchema,
  type ClockFormValues,
} from "@/features/attendance/schemas/clock.schema"
import { getErrorMessage, isApiError } from "@/lib/api-error"

export type ClockSheetType = "clock_in" | "clock_out"

/**
 * Bottom sheet holding the photo + keterangan form for both clock actions.
 * The clock type only changes the copy; the server decides the recorded time.
 */
export function ClockSheet({
  type,
  open,
  onOpenChange,
}: {
  type: ClockSheetType
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const checkInMutation = useCheckIn()
  const checkOutMutation = useCheckOut()
  const todayQuery = useTodayAttendance()
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<ClockFormValues>({
    resolver: zodResolver(clockSchema),
    defaultValues: { photo: null, note: "" },
  })

  useEffect(() => {
    if (!open) return

    setFormError(null)
    form.reset({ photo: null, note: "" })
  }, [form, open])

  const isClockIn = type === "clock_in"
  const isPending = checkInMutation.isPending || checkOutMutation.isPending

  async function onSubmit(values: ClockFormValues) {
    if (!values.photo) return
    setFormError(null)

    try {
      const mutation = isClockIn ? checkInMutation : checkOutMutation
      await mutation.mutateAsync({
        photo: values.photo,
        note: values.note || undefined,
      })

      toast.success(
        isClockIn
          ? "Clock in tercatat. Waktu diambil dari server."
          : "Clock out tercatat. Waktu diambil dari server.",
      )
      form.reset({ photo: null, note: "" })
      onOpenChange(false)
    } catch (error) {
      const message = getErrorMessage(error)

      // Conflicts mean the query cache is stale; refetch and close the sheet.
      if (isApiError(error) && error.status === 409) {
        toast.info(message)
        void todayQuery.refetch()
        onOpenChange(false)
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
                  icon={isClockIn ? Login03Icon : Logout03Icon}
                  size={18}
                  strokeWidth={1.8}
                />
              </span>
              {isClockIn ? "Clock In" : "Clock Out"}
            </SheetTitle>
            <SheetDescription>
              {isClockIn
                ? "Ambil satu foto sebagai bukti kehadiran, lalu kirim. Waktu clock in dicatat oleh server."
                : "Ambil foto saat menutup kerja hari ini. Waktu clock out dicatat oleh server."}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 space-y-4 overflow-y-auto px-6 pb-2">
            {formError && (
              <Alert variant="destructive">
                <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
                <AlertTitle>Absensi gagal dikirim</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <Controller
              control={form.control}
              name="photo"
              render={({ field, fieldState }) => (
                <ClockPhotoInput
                  value={field.value}
                  onChange={field.onChange}
                  onError={(message) => {
                    if (message) {
                      form.setError("photo", { message })
                    } else {
                      form.clearErrors("photo")
                    }
                  }}
                  error={fieldState.error?.message}
                  disabled={isPending}
                />
              )}
            />

            <Field data-invalid={Boolean(form.formState.errors.note)}>
              <FieldLabel htmlFor="clockNote">
                Keterangan{" "}
                <span className="font-normal text-muted-foreground">
                  (opsional)
                </span>
              </FieldLabel>
              <Textarea
                id="clockNote"
                placeholder={
                  isClockIn
                    ? "Contoh: WFH dari Jakarta Selatan, mulai kerja sesuai jadwal."
                    : "Contoh: Selesai bekerja, laporan harian sudah dikirim."
                }
                rows={3}
                disabled={isPending}
                aria-invalid={Boolean(form.formState.errors.note)}
                {...form.register("note")}
              />
              <FieldError errors={[form.formState.errors.note]} />
            </Field>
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
              {isPending ? (
                <>
                  <Spinner className="size-4" />
                  Mengirim…
                </>
              ) : (
                <>
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    strokeWidth={1.8}
                    data-icon="inline-start"
                  />
                  {isClockIn ? "Kirim Clock In" : "Kirim Clock Out"}
                </>
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
