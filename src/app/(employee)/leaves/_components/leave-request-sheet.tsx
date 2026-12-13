"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, CalendarOffIcon } from "@hugeicons/core-free-icons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/shared/date-picker";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCreateLeave } from "@/features/leaves/hooks/use-leaves";
import { LEAVE_TYPE_LABELS } from "@/features/leaves/lib/labels";
import {
  leaveRequestSchema,
  type LeaveRequestFormValues,
} from "@/features/leaves/schemas/leave-request.schema";
import { getErrorMessage, getErrorField } from "@/lib/api-error";
import { getJakartaDateString } from "@/lib/date";
import { compressPhotoToDataUrl } from "@/lib/image";
import { cn } from "@/lib/utils";
import { LeaveAttachmentInput } from "./leave-attachment-input";

const FORM_FIELDS = [
  "type",
  "durationType",
  "startDate",
  "endDate",
  "startTime",
  "endTime",
  "reason",
] as const;

const TYPE_OPTIONS = [
  { value: "sakit", label: "Sakit" },
  { value: "izin", label: "Izin" },
  { value: "cuti", label: "Cuti" },
] as const;

const DURATION_OPTIONS = [
  { value: "day", label: "Hari" },
  { value: "hour", label: "Jam" },
] as const;

function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-destructive">
      *
    </span>
  );
}

function createDefaults(): LeaveRequestFormValues {
  const today = getJakartaDateString();

  return {
    type: "cuti",
    durationType: "day",
    startDate: today,
    endDate: today,
    startTime: "09:00",
    endTime: "12:00",
    reason: "",
  };
}

export function LeaveRequestSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const createMutation = useCreateLeave();
  const [formError, setFormError] = useState<string | null>(null);
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);

  const form = useForm<LeaveRequestFormValues>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: createDefaults(),
  });

  const durationType = useWatch({ control: form.control, name: "durationType" });

  useEffect(() => {
    if (!open) return;

    setFormError(null);
    setAttachmentFile(null);
    setAttachmentPreview(null);
    form.reset(createDefaults());
  }, [form, open]);

  const isPending = createMutation.isPending;
  const isHourly = durationType === "hour";

  async function onSubmit(values: LeaveRequestFormValues) {
    setFormError(null);

    try {
      let attachmentUrl: string | null = null;
      if (attachmentFile) {
        attachmentUrl = await compressPhotoToDataUrl(attachmentFile, 1280, 0.7);
      }

      const leave = await createMutation.mutateAsync({
        type: values.type,
        durationType: values.durationType,
        startDate: values.startDate,
        endDate: values.durationType === "hour" ? values.startDate : values.endDate,
        startTime: values.durationType === "hour" ? values.startTime : null,
        endTime: values.durationType === "hour" ? values.endTime : null,
        reason: values.reason,
        attachmentUrl,
      });

      toast.success(`${LEAVE_TYPE_LABELS[leave.type]} terkirim. Menunggu persetujuan HR.`);
      onOpenChange(false);
    } catch (error) {
      const field = getErrorField(error);
      const message = getErrorMessage(error);

      const hiddenField = !isHourly && (field === "startTime" || field === "endTime");

      if (field && FORM_FIELDS.includes(field as (typeof FORM_FIELDS)[number]) && !hiddenField) {
        form.setError(field as keyof LeaveRequestFormValues, { message });
        return;
      }

      setFormError(message);
      toast.error(message);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={
          isMobile ? "mx-auto max-h-[92svh] max-w-lg gap-0 rounded-t-3xl border-t px-0" : "gap-0"
        }
      >
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-col">
          <SheetHeader className="pb-4 pr-14">
            <SheetTitle className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <HugeiconsIcon icon={CalendarOffIcon} size={18} strokeWidth={1.8} />
              </span>
              Ajukan Cuti & Izin
            </SheetTitle>
            <SheetDescription>Ajukan cuti tahunan, izin, atau sakit.</SheetDescription>
          </SheetHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 pb-2">
            {formError && (
              <Alert variant="destructive">
                <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
                <AlertTitle>Pengajuan gagal dikirim</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <Field data-invalid={Boolean(form.formState.errors.type)}>
              <FieldLabel htmlFor="leaveType" className="gap-0.5">
                Jenis Cuti <RequiredMark />
              </FieldLabel>
              <Controller
                control={form.control}
                name="type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={isPending}>
                    <SelectTrigger
                      id="leaveType"
                      className="w-full"
                      aria-invalid={Boolean(form.formState.errors.type)}
                    >
                      <SelectValue placeholder="Pilih jenis cuti" />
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

            <Field data-invalid={Boolean(form.formState.errors.durationType)}>
              <FieldLabel htmlFor="leaveDurationType" className="gap-0.5">
                Tipe Cuti <RequiredMark />
              </FieldLabel>
              <Controller
                control={form.control}
                name="durationType"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.clearErrors(["startDate", "endDate", "startTime", "endTime"]);
                      if (value === "hour") {
                        form.setValue("endDate", form.getValues("startDate"));
                      }
                    }}
                    disabled={isPending}
                  >
                    <SelectTrigger
                      id="leaveDurationType"
                      className="w-full"
                      aria-invalid={Boolean(form.formState.errors.durationType)}
                    >
                      <SelectValue placeholder="Pilih tipe cuti" />
                    </SelectTrigger>
                    <SelectContent>
                      {DURATION_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError errors={[form.formState.errors.durationType]} />
            </Field>

            {isHourly ? (
              <>
                <Field data-invalid={Boolean(form.formState.errors.startDate)}>
                  <FieldLabel className="gap-0.5">
                    Tanggal <RequiredMark />
                  </FieldLabel>
                  <Controller
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <DatePicker
                        value={field.value}
                        onChange={(value) => {
                          const next = value ?? field.value;
                          field.onChange(next);
                          form.setValue("endDate", next);
                        }}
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

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field data-invalid={Boolean(form.formState.errors.startTime)}>
                    <FieldLabel htmlFor="leaveStartTime" className="gap-0.5">
                      Waktu Dari <RequiredMark />
                    </FieldLabel>
                    <Input
                      id="leaveStartTime"
                      type="time"
                      disabled={isPending}
                      aria-invalid={Boolean(form.formState.errors.startTime)}
                      {...form.register("startTime")}
                    />
                    <FieldError errors={[form.formState.errors.startTime]} />
                  </Field>

                  <Field data-invalid={Boolean(form.formState.errors.endTime)}>
                    <FieldLabel htmlFor="leaveEndTime" className="gap-0.5">
                      Waktu Sampai <RequiredMark />
                    </FieldLabel>
                    <Input
                      id="leaveEndTime"
                      type="time"
                      disabled={isPending}
                      aria-invalid={Boolean(form.formState.errors.endTime)}
                      {...form.register("endTime")}
                    />
                    <FieldError errors={[form.formState.errors.endTime]} />
                  </Field>
                </div>
              </>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(form.formState.errors.startDate)}>
                  <FieldLabel className="gap-0.5">
                    Dari Tanggal <RequiredMark />
                  </FieldLabel>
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
                  <FieldLabel className="gap-0.5">
                    Sampai Tanggal <RequiredMark />
                  </FieldLabel>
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
                          form.formState.errors.endDate && "border-destructive ring-destructive/20",
                        )}
                      />
                    )}
                  />
                  <FieldError errors={[form.formState.errors.endDate]} />
                </Field>
              </div>
            )}

            <Field data-invalid={Boolean(form.formState.errors.reason)}>
              <FieldLabel htmlFor="leaveReason" className="gap-0.5">
                Alasan <RequiredMark />
              </FieldLabel>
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

            <Field>
              <FieldLabel>Dokumen Pendukung</FieldLabel>
              <LeaveAttachmentInput
                file={attachmentFile}
                preview={attachmentPreview}
                disabled={isPending}
                onChange={(file, preview) => {
                  setAttachmentFile(file);
                  setAttachmentPreview(preview);
                }}
              />
            </Field>
          </div>

          <SheetFooter className="mt-2 flex-row items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              size="lg"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending} size="lg">
              {isPending && <Spinner className="size-4" />}
              Ajukan
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
