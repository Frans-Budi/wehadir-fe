import { QueryClient } from "@tanstack/react-query"
import { isApiError } from "./api-error"

const NON_RETRYABLE_STATUSES = new Set([400, 401, 403, 404, 409, 413, 415, 429])

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (isApiError(error) && NON_RETRYABLE_STATUSES.has(error.status)) {
            return false
          }
          return failureCount < 1
        },
      },
      mutations: {
        retry: false,
      },
    },
  })
}
