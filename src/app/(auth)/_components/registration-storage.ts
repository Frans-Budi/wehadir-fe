"use client";

import type {
  RegistrationDraft,
  RegistrationFlowState,
} from "./registration-flow";

const FLOW_STORAGE_KEY = "absensi-wfh:registration-flow:v1";
const DRAFT_STORAGE_KEY = "absensi-wfh:registration-draft:v1";

function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;

  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  if (typeof window === "undefined") return;

  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    // The flow still works in memory when storage is unavailable.
  }
}

export function saveRegistrationFlow(state: RegistrationFlowState): void {
  writeStorage(FLOW_STORAGE_KEY, JSON.stringify(state));
}

export function readRegistrationFlow(): RegistrationFlowState | null {
  const stored = readStorage(FLOW_STORAGE_KEY);
  if (!stored) return null;

  try {
    return JSON.parse(stored) as RegistrationFlowState;
  } catch {
    return null;
  }
}

export function clearRegistrationFlow(): void {
  writeStorage(FLOW_STORAGE_KEY, null);
}

export function saveRegistrationDraft(draft: RegistrationDraft): void {
  writeStorage(DRAFT_STORAGE_KEY, JSON.stringify(draft));
}

export function readRegistrationDraft(): RegistrationDraft | null {
  const stored = readStorage(DRAFT_STORAGE_KEY);
  if (!stored) return null;

  try {
    return JSON.parse(stored) as RegistrationDraft;
  } catch {
    return null;
  }
}

export function clearRegistrationDraft(): void {
  writeStorage(DRAFT_STORAGE_KEY, null);
}
