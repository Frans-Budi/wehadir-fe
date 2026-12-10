import { api } from "@/lib/api-client"
import type { Company } from "@/types/models"
import type { CompanyFormValues } from "../schemas/company.schema"

export const companyApi = {
  get: () => api.get<Company>("/api/company"),

  update: (input: CompanyFormValues) =>
    api.patch<Company>("/api/company", input),
}

export const companyKeys = {
  all: ["company"] as const,
  me: () => [...companyKeys.all, "me"] as const,
}
