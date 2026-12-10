export interface ApiErrorDetails {
  field?: string
  [key: string]: unknown
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: ApiErrorDetails

  constructor(status: number, code: string, message: string, details?: ApiErrorDetails) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.details = details
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function getErrorMessage(
  error: unknown,
  fallback = "Terjadi kesalahan. Coba lagi.",
): string {
  if (isApiError(error)) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function getErrorField(error: unknown): string | undefined {
  return isApiError(error) ? error.details?.field : undefined
}

const STATUS_MESSAGES: Record<number, string> = {
  400: "Data yang dikirim tidak valid.",
  401: "Sesi Anda sudah berakhir. Silakan masuk kembali.",
  403: "Anda tidak memiliki akses untuk tindakan ini.",
  404: "Data yang diminta tidak ditemukan.",
  409: "Data ini sudah ada.",
  413: "Ukuran file terlalu besar.",
  415: "Format file tidak didukung.",
  429: "Terlalu banyak percobaan. Coba lagi nanti.",
  500: "Terjadi kesalahan di server. Coba lagi.",
}

export function getStatusMessage(status: number): string {
  return STATUS_MESSAGES[status] ?? "Permintaan gagal. Coba lagi."
}
