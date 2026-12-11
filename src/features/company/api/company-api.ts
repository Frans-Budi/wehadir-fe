import { api } from "@/lib/api-client"
import type { Company } from "@/types/models"

export interface UpdateCompanyInput {
  name?: string
  address?: string
  workStartTime?: string
  workEndTime?: string
  lateToleranceMinutes?: number | null
}

export const companyApi = {
  get: () => api.get<Company>("/api/company"),

  update: (input: UpdateCompanyInput) =>
    api.patch<Company>("/api/company", input),
}

export const companyKeys = {
  all: ["company"] as const,
  me: () => [...companyKeys.all, "me"] as const,
}
