"use client";

import { HugeiconsIcon } from "@hugeicons/react"
import { UserRemove01Icon } from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { getErrorMessage } from "@/lib/api-error"
import type { Employee } from "@/types/models"
import { useDeactivateEmployee } from "@/features/employees/hooks/use-employees"

export function DeactivateEmployeeDialog({
  employee,
  open,
  onOpenChange,
}: {
  employee: Employee | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const deactivateMutation = useDeactivateEmployee()

  async function handleConfirm() {
    if (!employee) return

    try {
      await deactivateMutation.mutateAsync(employee.id)
      toast.success(`${employee.fullName} dinonaktifkan.`)
      onOpenChange(false)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <HugeiconsIcon icon={UserRemove01Icon} size={20} strokeWidth={1.8} />
          </div>
          <AlertDialogTitle>Nonaktifkan karyawan?</AlertDialogTitle>
          <AlertDialogDescription>
            {employee
              ? `${employee.fullName} (${employee.employeeCode}) tidak akan dapat masuk lagi. Riwayat absensi tetap tersimpan dan dapat ditinjau HR.`
              : "Karyawan tidak akan dapat masuk lagi. Riwayat absensi tetap tersimpan."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deactivateMutation.isPending}>
            Batal
          </AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={deactivateMutation.isPending}
            onClick={() => void handleConfirm()}
          >
            {deactivateMutation.isPending && <Spinner className="size-4" />}
            Nonaktifkan
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
