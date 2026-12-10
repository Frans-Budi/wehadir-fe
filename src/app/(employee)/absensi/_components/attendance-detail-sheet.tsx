"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  Clock01Icon,
  InformationCircleIcon,
  Login03Icon,
  Logout03Icon,
} from "@hugeicons/core-free-icons";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { AttendancePhoto } from "@/components/shared/attendance-photo";
import { RecordedBadge } from "@/components/shared/badges";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatJakartaTime, formatWorkDate } from "@/lib/date";
import type { AttendanceRecord } from "@/types/models";

/**
 * Read-only recap of one attendance record, opened from the history list.
 * Sits at the bottom on mobile and docks from the right on desktop.
 */
export function AttendanceDetailSheet({
  record,
  open,
  onOpenChange,
}: {
  record: AttendanceRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={
          isMobile
            ? "mx-auto max-h-[92svh] max-w-lg gap-0 rounded-t-3xl border-t px-0"
            : "gap-0 px-0"
        }
      >
        {record && (
          <>
            <SheetHeader className="pb-4 pr-14">
              <SheetTitle className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <HugeiconsIcon icon={Clock01Icon} size={18} strokeWidth={1.8} />
                </span>
                Detail Absensi
              </SheetTitle>
              <SheetDescription>{formatWorkDate(record.workDate)}</SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-4 overflow-y-auto px-6 pb-6">
              <div className="flex items-center gap-2">
                <RecordedBadge />
                <span className="text-xs text-muted-foreground">
                  Waktu dicatat server (WIB)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-muted/60 p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <HugeiconsIcon
                      icon={Login03Icon}
                      size={14}
                      strokeWidth={1.8}
                      className="text-primary"
                    />
                    Masuk
                  </p>
                  <p className="mt-1 font-mono text-lg font-medium text-tabular">
                    {formatJakartaTime(record.checkInAt)}
                    <span className="ml-1 text-xs font-normal text-muted-foreground">
                      WIB
                    </span>
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/60 p-3">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <HugeiconsIcon
                      icon={Logout03Icon}
                      size={14}
                      strokeWidth={1.8}
                      className="text-primary"
                    />
                    Keluar
                  </p>
                  {record.checkOutAt ? (
                    <p className="mt-1 font-mono text-lg font-medium text-tabular">
                      {formatJakartaTime(record.checkOutAt)}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        WIB
                      </span>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-sm text-muted-foreground">-</p>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <figure className="space-y-1.5">
                  <figcaption className="text-xs font-medium text-muted-foreground">
                    Bukti masuk
                  </figcaption>
                  <AttendancePhoto
                    src={record.photoUrl}
                    alt={`Foto absen masuk ${formatWorkDate(record.workDate)}`}
                    className="aspect-4/3 w-full rounded-xl object-cover"
                  />
                </figure>
                <figure className="space-y-1.5">
                  <figcaption className="text-xs font-medium text-muted-foreground">
                    Bukti keluar
                  </figcaption>
                  <AttendancePhoto
                    src={record.checkOutPhotoUrl ?? null}
                    alt={`Foto absen keluar ${formatWorkDate(record.workDate)}`}
                    className="aspect-4/3 w-full rounded-xl object-cover"
                  />
                </figure>
              </div>

              {(record.note || record.checkOutNote) && (
                <div className="space-y-1.5 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                  {record.note && (
                    <p>
                      <span className="font-medium text-foreground">
                        Keterangan masuk:
                      </span>{" "}
                      {record.note}
                    </p>
                  )}
                  {record.checkOutNote && (
                    <p>
                      <span className="font-medium text-foreground">
                        Keterangan keluar:
                      </span>{" "}
                      {record.checkOutNote}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                <HugeiconsIcon
                  icon={InformationCircleIcon}
                  size={16}
                  strokeWidth={1.8}
                  className="mt-0.5 shrink-0"
                />
                <p>
                  Rekap ini sama dengan yang dilihat HR pada menu Absensi
                  harian.
                </p>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
