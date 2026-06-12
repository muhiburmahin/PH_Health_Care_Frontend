import { api } from "@/lib/axios";
import type { ApiResponse, Prescription, PrescriptionListParams } from "@/types";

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
};
