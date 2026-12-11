import { DEFAULT_WORK_END_TIME, DEFAULT_WORK_START_TIME, timeToMinutes } from "@/lib/work-time";
import type { AttendanceRecord, Company } from "@/types/models";

export const CLOCK_IN_EARLY_MINUTES = 60;
export const CLOCK_OUT_GRACE_MINUTES = 60;

export type WorkPolicy = Pick<Company, "workStartTime" | "workEndTime" | "lateToleranceMinutes">;

export type WorkPolicyInput = Partial<WorkPolicy> | null | undefined;

export const DEFAULT_WORK_POLICY: WorkPolicy = {
  workStartTime: DEFAULT_WORK_START_TIME,
  workEndTime: DEFAULT_WORK_END_TIME,
  lateToleranceMinutes: null,
};

export function getWorkPolicy(input?: WorkPolicyInput): WorkPolicy {
  return {
    workStartTime: input?.workStartTime ?? DEFAULT_WORK_START_TIME,
    workEndTime: input?.workEndTime ?? DEFAULT_WORK_END_TIME,
    lateToleranceMinutes: input?.lateToleranceMinutes ?? null,
  };
}

export function getJakartaMinutesFromIso(isoDate: string): number {
  const shifted = new Date(new Date(isoDate).getTime() + 7 * 60 * 60 * 1000);
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
}

export function getJakartaNowMinutes(date: Date = new Date()): number {
  return getJakartaMinutesFromIso(date.toISOString());
}

export type AttendanceDayStatus = "present" | "late";

export function getAttendanceDayStatus(
  record: Pick<AttendanceRecord, "checkInAt">,
  policyInput?: WorkPolicyInput,
): AttendanceDayStatus {
  const policy = getWorkPolicy(policyInput);
  const lateAfter =
    timeToMinutes(policy.workStartTime) + Math.max(0, policy.lateToleranceMinutes ?? 0);

  return getJakartaMinutesFromIso(record.checkInAt) > lateAfter ? "late" : "present";
}

export function getClockInWindow(policyInput?: WorkPolicyInput): {
  opensAt: number;
} {
  const policy = getWorkPolicy(policyInput);
  return {
    opensAt: Math.max(0, timeToMinutes(policy.workStartTime) - CLOCK_IN_EARLY_MINUTES),
  };
}

export function getClockOutWindow(policyInput?: WorkPolicyInput): {
  opensAt: number;
  closesAt: number;
} {
  const policy = getWorkPolicy(policyInput);
  const workEnd = timeToMinutes(policy.workEndTime);
  return {
    opensAt: workEnd,
    closesAt: workEnd + CLOCK_OUT_GRACE_MINUTES,
  };
}
