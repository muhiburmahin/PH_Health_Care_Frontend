import { api } from "@/lib/axios";
import type {
  ApiResponse,
  AuthUser,
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponse,
  RefreshTokenResponse,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
} from "@/types";

export const authService = {
  async register(payload: RegisterPayload) {
    const { data } = await api.post<ApiResponse<LoginResponse>>(
      "/auth/register",
      payload
    );
    return data;
  },

  async login(payload: LoginPayload) {
    const { data } = await api.post<ApiResponse<LoginResponse>>(
      "/auth/login",
      payload
    );
    return data;
  },

  async logout() {
    const { data } = await api.post<ApiResponse<null>>("/auth/logout");
    return data;
  },

  async refreshToken() {
    const { data } = await api.post<ApiResponse<RefreshTokenResponse>>(
      "/auth/refresh-token"
    );
    return data;
  },

  async forgotPassword(payload: ForgotPasswordPayload) {
    const { data } = await api.post<ApiResponse<null>>(
      "/auth/forgot-password",
      payload
    );
    return data;
  },

  async resetPassword(payload: ResetPasswordPayload) {
    const { data } = await api.post<ApiResponse<null>>(
      "/auth/reset-password",
      payload
    );
    return data;
  },

  async verifyEmail(payload: VerifyEmailPayload) {
    const { data } = await api.post<ApiResponse<{ user: AuthUser }>>(
      "/auth/verify-email",
      payload
    );
    return data;
  },
};
