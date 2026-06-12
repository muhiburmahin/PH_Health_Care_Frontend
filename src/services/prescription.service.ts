import { api } from "@/lib/axios";
import type {
  ApiResponse,
  Medicine,
  Prescription,
  PrescriptionListParams,
  PrescriptionStatus,
} from "@/types";

export const prescriptionService = {
  async getMyPrescriptions(params?: PrescriptionListParams) {
    const { data } = await api.get<ApiResponse<Prescription[]>>(
      "/prescriptions/me",
      { params }
    );
    return data;
  },

  async getPrescriptionById(id: string) {
    const { data } = await api.get<ApiResponse<Prescription>>(
      `/prescriptions/${id}`
    );
    return data;
  },

  async createPrescription(payload: {
    appointmentId: string;
    instructions: string;
    diagnosis?: string;
    followUpDate?: string;
    medicines: Medicine[];
  }) {
    const { data } = await api.post<ApiResponse<Prescription>>(
      "/prescriptions",
      payload
    );
    return data;
  },

  async updatePrescription(
    id: string,
    payload: {
      instructions?: string;
      diagnosis?: string;
      followUpDate?: string | null;
      medicines?: Medicine[];
      status?: PrescriptionStatus;
    }
  ) {
    const { data } = await api.patch<ApiResponse<Prescription>>(
      `/prescriptions/${id}`,
      payload
    );
    return data;
  },
};
