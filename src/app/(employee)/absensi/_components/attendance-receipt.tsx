"use client";

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Clock01Icon,
  InformationCircleIcon,
  Login03Icon,
  Logout03Icon,
} from "@hugeicons/core-free-icons"
import { Card } from "@/components/ui/card"
import {
  ManualAttendanceBadge,
  RecordedBadge,
} from "@/components/shared/badges"
import {
  formatJakartaTime,
  formatWorkDate,
} from "@/lib/date"
import type { AttendanceRecord } from "@/types/models"
import { AttendancePhoto } from "@/components/shared/attendance-photo"

/** After any clock action today: photo, both clock times, and keterangan. */
export function AttendanceReceipt({ record }: { record: AttendanceRecord }) {
  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-sm">
      <div className="grid sm:grid-cols-[240px_1fr]">
        <AttendancePhoto
          src={record.photoUrl}
          alt={`Foto clock in ${record.employeeName} pada ${formatWorkDate(record.workDate)}`}
          className="aspect-[4/3] w-full sm:aspect-auto sm:h-full"
        />

        <div className="flex flex-col justify-center p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <RecordedBadge />
            {record.source === "manual" && <ManualAttendanceBadge />}
            <span className="font-mono text-xs text-muted-foreground">
              {record.employeeCode}
            </span>
          </div>

          <h2 className="mt-3 text-lg font-semibold tracking-tight">
            Absensi hari ini tercatat
          </h2>
          <p className="text-sm text-muted-foreground">
            {formatWorkDate(record.workDate)}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <HugeiconsIcon
                  icon={Login03Icon}
                  size={14}
                  strokeWidth={1.8}
                  className="text-primary"
                />
                Clock in
              </p>
              <p className="mt-1 flex items-center gap-1.5 font-mono text-xl font-medium text-tabular">
                <HugeiconsIcon
                  icon={Clock01Icon}
                  size={18}
                  strokeWidth={1.8}
                  className="text-primary"
                />
                {formatJakartaTime(record.checkInAt)}
                <span className="text-xs font-normal text-muted-foreground">
                  WIB
                </span>
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <HugeiconsIcon
                  icon={Logout03Icon}
                  size={14}
                  strokeWidth={1.8}
                  className="text-primary"
                />
                Clock out
              </p>
              {record.checkOutAt ? (
                <p className="mt-1 flex items-center gap-1.5 font-mono text-xl font-medium text-tabular">
                  <HugeiconsIcon
                    icon={Clock01Icon}
                    size={18}
                    strokeWidth={1.8}
                    className="text-primary"
                  />
                  {formatJakartaTime(record.checkOutAt)}
                  <span className="text-xs font-normal text-muted-foreground">
                    WIB
                  </span>
                </p>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">
                  Belum clock out
                </p>
              )}
            </div>
          </div>

          {(record.note || record.checkOutNote) && (
            <div className="mt-4 space-y-1.5 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
              {record.note && (
                <p>
                  <span className="font-medium text-foreground">
                    Keterangan clock in:
                  </span>{" "}
                  {record.note}
                </p>
              )}
              {record.checkOutNote && (
                <p>
                  <span className="font-medium text-foreground">
                    Keterangan clock out:
                  </span>{" "}
                  {record.checkOutNote}
                </p>
              )}
            </div>
          )}

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
            <HugeiconsIcon
              icon={InformationCircleIcon}
              size={16}
              strokeWidth={1.8}
              className="mt-0.5 shrink-0"
            />
            <p>
              Waktu dicatat oleh server dalam zona Asia/Jakarta dan ikut
              muncul pada rekap absensi HR.
            </p>
          </div>
        </div>
      </div>
    </Card>
  )
}
