import { api } from "@/lib/axios";
import type {
  ApiResponse,
  Appointment,
  AppointmentListParams,
  BookAppointmentPayload,
  CancelAppointmentPayload,
  UpdateAppointmentStatusPayload,
} from "@/types";

export const appointmentService = {
  async bookAppointment(payload: BookAppointmentPayload) {
    const { data } = await api.post<ApiResponse<Appointment>>(
      "/appointments",
      payload
    );
    return data;
  },

  async getMyAppointments(params?: AppointmentListParams) {
    const { data } = await api.get<ApiResponse<Appointment[]>>(
      "/appointments/me",
      { params }
    );
    return data;
  },

  async getDoctorAppointments(params?: AppointmentListParams) {
    const { data } = await api.get<ApiResponse<Appointment[]>>(
      "/appointments/doctor/me",
      { params }
    );
    return data;
  },

  async getAllAppointments(params?: AppointmentListParams) {
    const { data } = await api.get<ApiResponse<Appointment[]>>(
      "/appointments",
      { params }
    );
    return data;
  },

  async getAppointmentById(id: string) {
    const { data } = await api.get<ApiResponse<Appointment>>(
      `/appointments/${id}`
    );
    return data;
  },

  async cancelAppointment(id: string, payload: CancelAppointmentPayload) {
    const { data } = await api.patch<ApiResponse<Appointment>>(
      `/appointments/${id}/cancel`,
      payload
    );
    return data;
  },

  async updateAppointmentStatus(
    id: string,
    payload: UpdateAppointmentStatusPayload
  ) {
    const { data } = await api.patch<ApiResponse<Appointment>>(
      `/appointments/${id}/status`,
      payload
    );
    return data;
  },
};
