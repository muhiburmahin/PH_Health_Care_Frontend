import { api } from "@/lib/axios";
import type {
  ApiResponse,
  Appointment,
  BookAppointmentPayload,
} from "@/types";

export const appointmentService = {
  async bookAppointment(payload: BookAppointmentPayload) {
    const { data } = await api.post<ApiResponse<Appointment>>(
      "/appointments",
      payload
    );
    return data;
  },
};
