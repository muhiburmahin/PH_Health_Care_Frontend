export interface Payment {
  id: string;
  amount: number;
  transactionId: string;
  status: string;
  paymentMethod?: string | null;
  paidAt?: string | null;
  refundedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  appointment: {
    id: string;
    status: string;
    paymentStatus: string;
    schedule: { startTime: string; endTime: string };
    doctor: {
      id: string;
      name: string;
      designation?: string;
      appointmentFee: number;
    };
    patient: {
      id: string;
      name: string;
      email: string;
      contactNumber?: string | null;
    };
  };
}

export interface StripeCheckoutResponse {
  paymentId: string;
  transactionId: string;
  amount: number;
  currency: string;
  provider: "STRIPE";
  checkoutUrl: string;
  sessionId: string;
}

export interface SslcommerzSessionResponse {
  paymentId: string;
  transactionId: string;
  amount: number;
  currency: string;
  provider: "SSLCOMMERZ";
  gatewayPageUrl: string;
  sessionKey: string;
}
