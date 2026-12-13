import type {
  AttendanceCorrectionStatus,
  AttendanceCorrectionType,
} from "@/types/models";

export const CORRECTION_TYPE_LABELS: Record<AttendanceCorrectionType, string> =
  {
    clock_in: "Absen masuk",
    clock_out: "Absen keluar",
  };

export function getCorrectionTypeLabel(type: AttendanceCorrectionType): string {
  return CORRECTION_TYPE_LABELS[type];
}

export const CORRECTION_STATUS_LABELS: Record<
  AttendanceCorrectionStatus,
  string
> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
};
