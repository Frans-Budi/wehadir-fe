"use client";

import { createContext } from "react"
import type { AuthUser, EmailVerificationChallenge } from "@/types/models"
import type {
  LoginInput,
  RegisterInput,
  VerifyEmailInput,
} from "./api/auth-api"

export type AuthStatus = "loading" | "authenticated" | "unauthenticated"

export interface AuthContextValue {
  user: AuthUser | null
  status: AuthStatus
  login: (input: LoginInput) => Promise<AuthUser>
  loginPending: boolean
  register: (input: RegisterInput) => Promise<EmailVerificationChallenge>
  registerPending: boolean
  verifyEmail: (input: VerifyEmailInput) => Promise<AuthUser>
  verifyPending: boolean
  resendVerification: (
    verificationId: string,
  ) => Promise<EmailVerificationChallenge>
  resendPending: boolean
  logout: () => void
  logoutPending: boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)
