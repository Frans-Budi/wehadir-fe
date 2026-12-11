"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authKeys } from "@/features/auth/api/auth-api";
import { companyApi, companyKeys, type UpdateCompanyInput } from "../api/company-api";

export function useCompany() {
  return useQuery({
    queryKey: companyKeys.me(),
    queryFn: companyApi.get,
  });
}

export function useUpdateCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateCompanyInput) => companyApi.update(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: companyKeys.all });
      void queryClient.invalidateQueries({ queryKey: authKeys.me });
    },
  });
}
