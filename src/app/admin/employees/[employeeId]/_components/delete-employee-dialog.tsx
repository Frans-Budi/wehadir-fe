"use client";

import { useRouter } from "next/navigation";
import type { Route } from "next";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useDeleteEmployee } from "@/features/employees/hooks/use-employees";
import { getErrorMessage } from "@/lib/api-error";
import type { Employee } from "@/types/models";

export function DeleteEmployeeDialog({
  employee,
  open,
  onOpenChange,
  redirectTo,
}: {
  employee: Employee;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where to land after the record is gone (the list, usually). */
  redirectTo: Route;
}) {
  const router = useRouter();
  const deleteMutation = useDeleteEmployee();

  async function handleConfirm() {
    try {
      await deleteMutation.mutateAsync(employee.id);
      toast.success(`${employee.fullName} dihapus permanen.`);
      onOpenChange(false);
      router.replace(redirectTo);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <HugeiconsIcon icon={Delete02Icon} size={20} strokeWidth={1.8} />
          </div>
          <AlertDialogTitle>Hapus karyawan?</AlertDialogTitle>
          <AlertDialogDescription>
            {employee.fullName} akan dihapus permanen beserta akun login, riwayat absensi, dan
            pengajuan cuti & izinnya. Tindakan ini tidak dapat dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>Batal</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={deleteMutation.isPending}
            onClick={() => void handleConfirm()}
          >
            {deleteMutation.isPending && <Spinner className="size-4" />}
            Hapus permanen
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
