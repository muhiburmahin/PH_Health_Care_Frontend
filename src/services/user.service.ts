import { api } from "@/lib/axios";
import type {
  ApiResponse,
  AuthUser,
  CreateDoctorByAdminPayload,
  Doctor,
} from "@/types";

export const userService = {
  async getMe() {
    const { data } = await api.get<ApiResponse<AuthUser>>("/users/me");
    return data;
  },

  async updateProfile(payload: {
    name?: string;
    phone?: string;
    image?: string;
    profilePhoto?: string;
    contactNumber?: string;
    address?: string;
    bio?: string;
  }) {
    const { data } = await api.patch<ApiResponse<AuthUser>>(
      "/users/me",
      payload
    );
    return data;
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }) {
    const { data } = await api.patch<ApiResponse<null>>(
      "/users/me/password",
      payload
    );
    return data;
  },

  async deleteAccount() {
    const { data } = await api.delete<ApiResponse<null>>("/users/me");
    return data;
  },

  async createDoctor(payload: CreateDoctorByAdminPayload) {
    const { data } = await api.post<ApiResponse<Doctor>>(
      "/users/doctors",
      payload
    );
    return data;
  },
};
