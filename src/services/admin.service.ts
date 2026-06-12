import { api } from "@/lib/axios";
import type {
  AdminDashboardStats,
  ApiResponse,
  PlatformUser,
  PlatformUserListParams,
  UserStatus,
} from "@/types";

export const adminService = {
  async getDashboardStats() {
    const { data } = await api.get<ApiResponse<AdminDashboardStats>>(
      "/admins/dashboard"
    );
    return data;
  },

  async getUsers(params?: PlatformUserListParams) {
    const { data } = await api.get<ApiResponse<PlatformUser[]>>(
      "/admins/users",
      { params }
    );
    return data;
  },

  async updateUserStatus(userId: string, status: UserStatus) {
    const { data } = await api.patch<ApiResponse<PlatformUser>>(
      `/admins/users/${userId}/status`,
      { status }
    );
    return data;
  },
};
