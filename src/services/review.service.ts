import { api } from "@/lib/axios";
import type { ApiResponse, Review } from "@/types";

export const reviewService = {
  async createReview(payload: {
    appointmentId: string;
    rating: number;
    comment?: string;
  }) {
    const { data } = await api.post<ApiResponse<Review>>("/reviews", payload);
    return data;
  },

  async getMyReviews(params?: { page?: number; limit?: number }) {
    const { data } = await api.get<ApiResponse<Review[]>>("/reviews/me", {
      params,
    });
    return data;
  },

  async getReviewByAppointment(appointmentId: string) {
    const { data } = await api.get<ApiResponse<Review | null>>(
      `/reviews/appointment/${appointmentId}`
    );
    return data;
  },

  async getAllReviews(params?: {
    page?: number;
    limit?: number;
    doctorId?: string;
    isVisible?: boolean;
  }) {
    const { data } = await api.get<ApiResponse<Review[]>>("/reviews", {
      params: {
        ...params,
        isVisible:
          params?.isVisible === undefined
            ? undefined
            : String(params.isVisible),
      },
    });
    return data;
  },

  async updateReviewVisibility(id: string, isVisible: boolean) {
    const { data } = await api.patch<ApiResponse<Review>>(
      `/reviews/${id}/visibility`,
      { isVisible }
    );
    return data;
  },
};
