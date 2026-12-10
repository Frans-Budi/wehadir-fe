import type { EmailVerificationChallenge } from "@/types/models";
import type { RegisterFormValues } from "@/features/auth/schemas/register.schema";

/** Non-secret registration fields used to prefill the form when the user goes back. */
export type RegistrationDraft = Pick<
  RegisterFormValues,
  "companyName" | "companyAddress" | "name" | "email"
>;

export interface RegistrationFlowState {
  challenge: EmailVerificationChallenge;
  draft: RegistrationDraft;
}

export function toRegistrationDraft(
  values: RegisterFormValues,
): RegistrationDraft {
  return {
    companyName: values.companyName,
    companyAddress: values.companyAddress ?? "",
    name: values.name,
    email: values.email,
  };
}
