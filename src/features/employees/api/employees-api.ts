import { api, toQueryString } from "@/lib/api-client"
import type {
  Employee,
  EmployeesResponse,
  EmployeeStatus,
} from "@/types/models"
import type { EmployeeFormValues } from "../schemas/employee.schema"

export interface EmployeeListParams {
  query?: string
  status?: EmployeeStatus | "all"
  page?: number
}

export const employeesApi = {
  list: (params: EmployeeListParams = {}) =>
    api.get<EmployeesResponse>(`/api/employees${toQueryString(params)}`),

  get: (employeeId: string) =>
    api.get<Employee>(`/api/employees/${employeeId}`),

  create: (input: EmployeeFormValues) =>
    api.post<Employee>("/api/employees", input),

  update: (employeeId: string, input: EmployeeFormValues) =>
    api.patch<Employee>(`/api/employees/${employeeId}`, input),

  deactivate: (employeeId: string) =>
    api.delete<Employee>(`/api/employees/${employeeId}`),
}

export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
  list: (params: EmployeeListParams) =>
    [...employeeKeys.lists(), params] as const,
  detail: (employeeId: string) =>
    [...employeeKeys.all, "detail", employeeId] as const,
}
