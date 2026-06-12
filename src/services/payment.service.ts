import { api } from "@/lib/axios";
import type {
  ApiResponse,
  Payment,
  SslcommerzSessionResponse,
  StripeCheckoutResponse,
} from "@/types";

export const paymentService = {
  async createStripeCheckout(appointmentId: string) {
    const { data } = await api.post<ApiResponse<StripeCheckoutResponse>>(
      "/payments/stripe/checkout",
      { appointmentId }
    );
    return data;
  },

  async createSslcommerzSession(appointmentId: string) {
    const { data } = await api.post<ApiResponse<SslcommerzSessionResponse>>(
      "/payments/sslcommerz/init",
      { appointmentId }
    );
    return data;
  },

  async verifyStripeSession(sessionId: string) {
    const { data } = await api.get<ApiResponse<Payment>>(
      "/payments/stripe/verify",
      { params: { session_id: sessionId } }
    );
    return data;
  },

  async getMyPayments(params?: { page?: number; limit?: number }) {
    const { data } = await api.get<ApiResponse<Payment[]>>("/payments/me", {
      params,
    });
    return data;
  },

  async getPaymentByAppointment(appointmentId: string) {
    const { data } = await api.get<ApiResponse<Payment>>(
      `/payments/appointment/${appointmentId}`
    );
    return data;
  },
};
