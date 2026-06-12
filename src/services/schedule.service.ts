import { api } from "@/lib/axios";
import type { ApiResponse, DoctorSchedule, PaginationParams } from "@/types";

export const scheduleService = {
  async getDoctorSchedules(
    doctorId: string,
    params?: { page?: number; limit?: number }
  ) {
    const { data } = await api.get<ApiResponse<DoctorSchedule[]>>(
      `/schedules/doctor/${doctorId}`,
      { params: { limit: 20, ...params } }
    );
    return data;
  },

  async getMySchedules(
    params?: PaginationParams & {
      isBooked?: boolean;
      fromDate?: string;
      toDate?: string;
    }
  ) {
    const { data } = await api.get<ApiResponse<DoctorSchedule[]>>(
      "/schedules/me",
      { params }
    );
    return data;
  },

  async createSchedules(slots: { startTime: string; endTime: string }[]) {
    const { data } = await api.post<ApiResponse<DoctorSchedule[]>>(
      "/schedules/me",
      { slots }
    );
    return data;
  },

  async updateSchedule(
    scheduleId: string,
    payload: { startTime?: string; endTime?: string }
  ) {
    const { data } = await api.patch<ApiResponse<DoctorSchedule>>(
      `/schedules/me/${scheduleId}`,
      payload
    );
    return data;
  },

  async deleteSchedule(scheduleId: string) {
    const { data } = await api.delete<ApiResponse<null>>(
      `/schedules/me/${scheduleId}`
    );
    return data;
  },
};
