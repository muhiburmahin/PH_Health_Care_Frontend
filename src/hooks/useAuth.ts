"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { getDashboardHome, PUBLIC_ROUTES } from "@/constants/routes";
import {
  clearAuthError,
  fetchMe,
  forgotPassword,
  initializeAuth,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
  toLayoutUser,
  verifyEmail,
} from "@/store/slices/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type {
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
} from "@/types";

export function useAuth() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, isInitialized, error } =
    useAppSelector((state) => state.auth);

  const layoutUser = user ? toLayoutUser(user) : null;

  const login = useCallback(
    async (payload: LoginPayload, redirectTo?: string) => {
      const result = await dispatch(loginUser(payload));
      if (loginUser.fulfilled.match(result)) {
        const home =
          redirectTo ?? getDashboardHome(result.payload.role);
        router.push(home);
        return { success: true as const };
      }
      return { success: false as const, error: result.payload as string };
    },
    [dispatch, router]
  );

  const register = useCallback(
    async (payload: RegisterPayload, redirectTo?: string) => {
      const result = await dispatch(registerUser(payload));
      if (registerUser.fulfilled.match(result)) {
        const home =
          redirectTo ?? getDashboardHome(result.payload.role);
        router.push(home);
        return { success: true as const };
      }
      return { success: false as const, error: result.payload as string };
    },
    [dispatch, router]
  );

  const logout = useCallback(async () => {
    await dispatch(logoutUser());
    router.push(PUBLIC_ROUTES.login);
  }, [dispatch, router]);

  const initAuth = useCallback(() => {
    if (!isInitialized) {
      dispatch(initializeAuth());
    }
  }, [dispatch, isInitialized]);

  const refreshUser = useCallback(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  const sendForgotPassword = useCallback(
    (payload: ForgotPasswordPayload) => dispatch(forgotPassword(payload)),
    [dispatch]
  );

  const sendResetPassword = useCallback(
    (payload: ResetPasswordPayload) => dispatch(resetPassword(payload)),
    [dispatch]
  );

  const sendVerifyEmail = useCallback(
    (payload: VerifyEmailPayload) => dispatch(verifyEmail(payload)),
    [dispatch]
  );

  const clearError = useCallback(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  return {
    user,
    layoutUser,
    isAuthenticated,
    isLoading,
    isInitialized,
    error,
    login,
    register,
    logout,
    initAuth,
    refreshUser,
    sendForgotPassword,
    sendResetPassword,
    sendVerifyEmail,
    clearError,
  };
}
