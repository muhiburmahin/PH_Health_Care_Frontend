import { api } from "@/lib/axios";
import type { ApiResponse } from "@/types";
import type { DoctorSchedule } from "@/types/doctor";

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
};
