"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { authKeys } from "@/features/auth/api/auth-api"
import { companyApi, companyKeys } from "../api/company-api"
import type { CompanyFormValues } from "../schemas/company.schema"

export function useCompany() {
  return useQuery({
    queryKey: companyKeys.me(),
    queryFn: companyApi.get,
  })
}

export function useUpdateCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CompanyFormValues) => companyApi.update(input),
    onSuccess: () => {
      // The company name shows up in the sidebar and the header switcher via
      // /api/auth/me, so refresh it after a rename.
      void queryClient.invalidateQueries({ queryKey: companyKeys.all })
      void queryClient.invalidateQueries({ queryKey: authKeys.me })
    },
  })
}
