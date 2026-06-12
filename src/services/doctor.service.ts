import { api } from "@/lib/axios";
import type {
  ApiResponse,
  Doctor,
  DoctorListParams,
  PaginationMeta,
  Review,
  UpdateDoctorProfilePayload,
} from "@/types";

export const doctorService = {
  async getDoctors(params?: DoctorListParams) {
    const { data } = await api.get<ApiResponse<Doctor[]>>("/doctors", {
      params,
    });
    return data;
  },

  async getDoctorById(id: string) {
    const { data } = await api.get<ApiResponse<Doctor>>(`/doctors/${id}`);
    return data;
  },

  async getMyProfile() {
    const { data } = await api.get<ApiResponse<Doctor>>("/doctors/me/profile");
    return data;
  },

  async updateMyProfile(payload: UpdateDoctorProfilePayload) {
    const { data } = await api.patch<ApiResponse<Doctor>>(
      "/doctors/me/profile",
      payload
    );
    return data;
  },

  async updateAvailability(isAvailable: boolean) {
    const { data } = await api.patch<ApiResponse<Doctor>>(
      "/doctors/me/availability",
      { isAvailable }
    );
    return data;
  },

  async getDoctorReviews(
    id: string,
    params?: { page?: number; limit?: number }
  ) {
    const { data } = await api.get<
      ApiResponse<Review[]> & {
        meta?: PaginationMeta & {
          averageRating?: number;
          totalReviews?: number;
        };
      }
    >(`/doctors/${id}/reviews`, { params });
    return data;
  },
};
