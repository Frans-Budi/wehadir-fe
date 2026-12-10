"use client";

import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Alert02Icon,
  Camera01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons"
import { PageHeader } from "@/components/shared/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { CheckInReceipt } from "./check-in-receipt"
import { PhotoUploader } from "./photo-uploader"
import { useCheckIn, useTodayAttendance } from "@/features/attendance/hooks/use-attendance"
import {
  checkInSchema,
  type CheckInFormValues,
} from "@/features/attendance/schemas/check-in.schema"
import { isApiError, getErrorMessage } from "@/lib/api-error"
import {
  getJakartaDateString,
  getJakartaGreeting,
  getJakartaTodayLabel,
} from "@/lib/date"
import { ErrorState } from "@/components/shared/error-state"

export function CheckInContent() {
  const { user } = useAuth()
  const today = getJakartaDateString()
  const todayQuery = useTodayAttendance(today)
  const checkInMutation = useCheckIn()
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<CheckInFormValues>({
    resolver: zodResolver(checkInSchema),
    defaultValues: { photo: null },
  })

  const record = todayQuery.data ?? null
  const firstName = user?.name.split(" ")[0] ?? "Karyawan"

  async function onSubmit(values: CheckInFormValues) {
    if (!values.photo) return
    setFormError(null)

    try {
      await checkInMutation.mutateAsync(values.photo)
      form.reset({ photo: null })
      toast.success("Check-in tercatat. Waktu diambil dari server.")
    } catch (error) {
      const message = getErrorMessage(error)

      if (isApiError(error) && error.status === 409) {
        toast.info(message)
        void todayQuery.refetch()
        return
      }

      setFormError(message)
      toast.error(message)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Check-in harian"
        title={`${getJakartaGreeting()}, ${firstName}`}
        description={`Kirim bukti kehadiran untuk ${getJakartaTodayLabel()}. Waktu check-in dicatat server dalam zona Asia/Jakarta (WIB).`}
        actions={
          <Badge variant="outline" className="gap-1.5 bg-card">
            <HugeiconsIcon icon={Clock01Icon} size={14} strokeWidth={1.8} />
            {user?.employeeCode}
          </Badge>
        }
      />

      {todayQuery.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      ) : todayQuery.isError ? (
        <ErrorState
          title="Status check-in tidak dapat dimuat"
          description={getErrorMessage(todayQuery.error)}
          onRetry={() => void todayQuery.refetch()}
        />
      ) : record ? (
        <CheckInReceipt record={record} />
      ) : (
        <>
          <Card className="gap-0 overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-card p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                <HugeiconsIcon icon={Camera01Icon} size={22} strokeWidth={1.8} />
              </div>
              <div>
                <h2 className="font-semibold tracking-tight">
                  Belum check-in hari ini
                </h2>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  Ambil satu foto sebagai bukti kehadiran, lalu kirim. Satu akun
                  hanya dapat check-in satu kali per hari kerja.
                </p>
              </div>
            </div>
          </Card>

          <Card className="gap-0 p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold tracking-tight">
                  Kirim bukti kehadiran
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Foto akan menggantikan formulir setelah berhasil dikirim.
                </p>
              </div>
              <Badge variant="secondary">Wajib foto</Badge>
            </div>

            <form
              onSubmit={form.handleSubmit(onSubmit)}
              noValidate
              className="mt-5 space-y-4"
            >
              <Controller
                control={form.control}
                name="photo"
                render={({ field, fieldState }) => (
                  <PhotoUploader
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
                    disabled={checkInMutation.isPending}
                  />
                )}
              />

              {formError && (
                <Alert variant="destructive">
                  <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
                  <AlertTitle>Check-in gagal</AlertTitle>
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full sm:w-auto"
                disabled={checkInMutation.isPending}
              >
                {checkInMutation.isPending ? (
                  <>
                    <Spinner className="size-4" />
                    Mengirim check-in…
                  </>
                ) : (
                  <>
                    <HugeiconsIcon
                      icon={CheckmarkCircle02Icon}
                      strokeWidth={1.8}
                      data-icon="inline-start"
                    />
                    Check in sekarang
                  </>
                )}
              </Button>

              <div className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <HugeiconsIcon
                  icon={InformationCircleIcon}
                  size={15}
                  strokeWidth={1.8}
                  className="mt-0.5 shrink-0"
                />
                <p>
                  Ekstensi yang diterima hanya JPG atau PNG dengan ukuran
                  maksimal 5 MB. Data demo disimpan di browser, bukan di server
                  produksi.
                </p>
              </div>
            </form>
          </Card>
        </>
      )}
    </div>
  )
}
