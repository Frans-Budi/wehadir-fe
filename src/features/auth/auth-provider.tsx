"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { AUTH_UNAUTHORIZED_EVENT } from "@/lib/auth-events";
import { writeAnonymousSnapshot, writeAuthSnapshot } from "@/lib/auth-snapshot";
import type { AuthResponse } from "@/types/models";
import { AuthContext } from "./auth-context";
import {
  authApi,
  authKeys,
  type LoginInput,
  type RegisterInput,
  type VerifyEmailInput,
} from "./api/auth-api";

export function AuthProvider({
  children,
  initialAuth,
}: {
  children: ReactNode;
  initialAuth?: AuthResponse | null;
}) {
  const queryClient = useQueryClient();
  const [sessionEnded, setSessionEnded] = useState(false);

  const meQuery = useQuery({
    queryKey: authKeys.me,
    queryFn: authApi.me,
    retry: false,
    staleTime: 5 * 60 * 1000,
    initialData: initialAuth,
    initialDataUpdatedAt: 0,
  });

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (response) => {
      setSessionEnded(false);
      writeAuthSnapshot(response.user);
      queryClient.setQueryData(authKeys.me, response);
    },
  });

  const registerMutation = useMutation({
    mutationFn: authApi.register,
  });

  const verifyEmailMutation = useMutation({
    mutationFn: authApi.verifyEmail,
    onSuccess: (response) => {
      setSessionEnded(false);
      writeAuthSnapshot(response.user);
      queryClient.setQueryData(authKeys.me, response);
    },
  });

  const resendVerificationMutation = useMutation({
    mutationFn: authApi.resendVerification,
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      setSessionEnded(true);
      writeAnonymousSnapshot();
      queryClient.clear();
      queryClient.setQueryData(authKeys.me, null);
    },
  });

  useEffect(() => {
    if (meQuery.data === undefined) return;

    if (meQuery.data?.user) {
      writeAuthSnapshot(meQuery.data.user);
    } else {
      writeAnonymousSnapshot();
    }
  }, [meQuery.data]);

  useEffect(() => {
    function handleUnauthorized() {
      setSessionEnded(true);
      writeAnonymousSnapshot();
      queryClient.clear();
      queryClient.setQueryData(authKeys.me, null);
      toast.error("Sesi Anda berakhir. Silakan masuk kembali.");
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [queryClient]);

  const user = sessionEnded ? null : (meQuery.data?.user ?? null);
  const status = sessionEnded
    ? "unauthenticated"
    : meQuery.isPending
      ? "loading"
      : user
        ? "authenticated"
        : "unauthenticated";

  async function login(input: LoginInput) {
    const response = await loginMutation.mutateAsync(input);
    return response.user;
  }

  async function register(input: RegisterInput) {
    return registerMutation.mutateAsync(input);
  }

  async function verifyEmail(input: VerifyEmailInput) {
    const response = await verifyEmailMutation.mutateAsync(input);
    return response.user;
  }

  async function resendVerification(verificationId: string) {
    return resendVerificationMutation.mutateAsync(verificationId);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        login,
        loginPending: loginMutation.isPending,
        register,
        registerPending: registerMutation.isPending,
        verifyEmail,
        verifyPending: verifyEmailMutation.isPending,
        resendVerification,
        resendPending: resendVerificationMutation.isPending,
        logout: () => logoutMutation.mutate(),
        logoutPending: logoutMutation.isPending,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
