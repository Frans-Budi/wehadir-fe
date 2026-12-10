import { api } from "@/lib/api-client"
import { isApiError } from "@/lib/api-error"
import type { AuthResponse, EmailVerificationChallenge } from "@/types/models"

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  companyName: string
  companyAddress?: string
  name: string
  email: string
  password: string
}

export interface VerifyEmailInput {
  verificationId: string
  code: string
}

export interface ProfileInput {
  name: string
}

export const authApi = {
  login: (input: LoginInput) =>
    api.post<AuthResponse>("/api/auth/login", input),

  register: (input: RegisterInput) =>
    api.post<EmailVerificationChallenge>("/api/auth/register", input),

  verifyEmail: (input: VerifyEmailInput) =>
    api.post<AuthResponse>("/api/auth/verify-email", input),

  resendVerification: (verificationId: string) =>
    api.post<EmailVerificationChallenge>("/api/auth/resend-verification", {
      verificationId,
    }),

  me: async (): Promise<AuthResponse | null> => {
    try {
      return await api.get<AuthResponse>("/api/auth/me")
    } catch (error) {
      if (isApiError(error) && error.status === 401) return null
      throw error
    }
  },

  logout: () => api.post<void>("/api/auth/logout"),

  updateProfile: (input: ProfileInput) =>
    api.patch<AuthResponse>("/api/auth/profile", input),
}

export const authKeys = {
  me: ["auth", "me"] as const,
}
