import { api } from "@/lib/axios";
import type {
  ApiResponse,
  CreateSpecialtyPayload,
  PaginationParams,
  SpecialtyRecord,
  UpdateSpecialtyPayload,
} from "@/types";

export const specialtyService = {
  async getSpecialties(params?: PaginationParams & { searchTerm?: string }) {
    const { data } = await api.get<ApiResponse<SpecialtyRecord[]>>(
      "/specialties",
      { params }
    );
    return data;
  },

  async createSpecialty(payload: CreateSpecialtyPayload) {
    const { data } = await api.post<ApiResponse<SpecialtyRecord>>(
      "/specialties",
      payload
    );
    return data;
  },

  async updateSpecialty(id: string, payload: UpdateSpecialtyPayload) {
    const { data } = await api.patch<ApiResponse<SpecialtyRecord>>(
      `/specialties/${id}`,
      payload
    );
    return data;
  },

  async deleteSpecialty(id: string) {
    const { data } = await api.delete<ApiResponse<null>>(`/specialties/${id}`);
    return data;
  },
};
