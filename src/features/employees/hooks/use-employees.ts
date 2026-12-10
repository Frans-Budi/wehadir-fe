"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import type { EmployeeFormValues } from "../schemas/employee.schema"
import {
  employeeKeys,
  employeesApi,
  type EmployeeListParams,
} from "../api/employees-api"
export function useEmployees(params: EmployeeListParams) {
  return useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: () => employeesApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useEmployeeDetail(employeeId: string | undefined) {
  return useQuery({
    queryKey: employeeKeys.detail(employeeId ?? ""),
    queryFn: () => employeesApi.get(employeeId as string),
    enabled: Boolean(employeeId),
  })
}

export function useCreateEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: EmployeeFormValues) => employeesApi.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: employeeKeys.all })
    },
  })
}

export function useUpdateEmployee(employeeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: EmployeeFormValues) =>
      employeesApi.update(employeeId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: employeeKeys.all })
    },
  })
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (employeeId: string) => employeesApi.remove(employeeId),
    onSuccess: (_employee, employeeId) => {
      // The detail screen navigates away; leave its cache alone so it does not
      // refetch a record that no longer exists and flash a 404.
      queryClient.removeQueries({ queryKey: employeeKeys.detail(employeeId) })
      void queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
    },
  })
}
