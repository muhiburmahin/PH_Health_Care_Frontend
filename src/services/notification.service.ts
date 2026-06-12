import { api } from "@/lib/axios";
import type { ApiResponse, Notification, PaginationParams } from "@/types";

export const notificationService = {
  async getUnreadCount() {
    const { data } = await api.get<ApiResponse<{ unreadCount: number }>>(
      "/notifications/me/unread-count"
    );
    return data;
  },

  async getMyNotifications(params?: PaginationParams) {
    const { data } = await api.get<ApiResponse<Notification[]>>(
      "/notifications/me",
      { params }
    );
    return data;
  },

  async markAsRead(id: string) {
    const { data } = await api.patch<ApiResponse<Notification>>(
      `/notifications/${id}/read`
    );
    return data;
  },

  async markAllAsRead() {
    const { data } = await api.patch<ApiResponse<null>>(
      "/notifications/me/read-all"
    );
    return data;
  },
};
