"use client";

import { ApiError, getStatusMessage, isApiError, type ApiErrorDetails } from "./api-error"
import { AUTH_UNAUTHORIZED_EVENT } from "./auth-events"
import { apiBaseUrl, isMockMode } from "./env"

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE"

interface RequestOptions {
  method: HttpMethod
  body?: unknown
  formData?: FormData
}

interface ErrorEnvelope {
  error?: {
    code?: string
    message?: string
    details?: ApiErrorDetails
  }
}

function notifyUnauthorized(path: string, error: unknown) {
  if (!isApiError(error) || error.status !== 401) return
  if (path.startsWith("/api/auth/")) return

  window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT))
}

async function request<T>(path: string, options: RequestOptions): Promise<T> {
  if (isMockMode) {
    try {
      const { handleMockRequest } = await import("@/mocks/server")
      return await handleMockRequest<T>(
        options.method,
        path,
        options.formData ?? options.body,
      )
    } catch (error) {
      notifyUnauthorized(path, error)
      throw error
    }
  }

  const url = `${apiBaseUrl}${path}`
  const headers = new Headers({ Accept: "application/json" })
  let body: BodyInit | undefined

  if (options.formData) {
    body = options.formData
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json")
    body = JSON.stringify(options.body)
  }

  let response: Response
  try {
    response = await fetch(url, {
      method: options.method,
      headers,
      body,
      credentials: "include",
    })
  } catch {
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.",
    )
  }

  if (!response.ok) {
    let payload: ErrorEnvelope | null = null
    try {
      payload = (await response.json()) as ErrorEnvelope
    } catch {
      // The API may return HTML or an empty body; the status still matters.
    }

    const error = new ApiError(
      response.status,
      payload?.error?.code ?? "REQUEST_FAILED",
      payload?.error?.message ?? getStatusMessage(response.status),
      payload?.error?.details,
    )
    notifyUnauthorized(path, error)
    throw error
  }
  if (response.status === 204) return undefined as T

  return (await response.json()) as T
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  postForm: <T>(path: string, formData: FormData) =>
    request<T>(path, { method: "POST", formData }),
}

export function toQueryString<T extends object>(params: T): string {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (typeof value !== "string" && typeof value !== "number") continue
    if (value === "") continue
    search.set(key, String(value))
  }

  const query = search.toString()
  return query ? `?${query}` : ""
}
