import type { PaginationParams } from "./api";

export type AppointmentStatus =
  | "SCHEDULED"
  | "INPROGRESS"
  | "COMPLETED"
  | "CANCELED";

export type PaymentStatus = "PAID" | "UNPAID" | "REFUNDED" | "FAILED";

export interface AppointmentPatient {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string | null;
  contactNumber?: string | null;
}

export interface AppointmentDoctor {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string | null;
  designation?: string;
  qualification?: string;
  appointmentFee?: number;
  contactNumber?: string | null;
}

export interface AppointmentSchedule {
  id: string;
  startTime: string;
  endTime: string;
}

export interface AppointmentPayment {
  id: string;
  status: PaymentStatus;
  amount: number;
  transactionId?: string | null;
  paidAt?: string | null;
}

export interface Appointment {
  id: string;
  videoCallingId: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  notes?: string | null;
  cancelReason?: string | null;
  isFollowUp: boolean;
  createdAt: string;
  updatedAt: string;
  patient: AppointmentPatient;
  doctor: AppointmentDoctor;
  schedule: AppointmentSchedule;
  payment?: AppointmentPayment | null;
  prescription?: { id: string; status: string } | null;
  review?: { id: string; rating: number } | null;
}

export interface BookAppointmentPayload {
  doctorId: string;
  scheduleId: string;
  notes?: string;
  isFollowUp?: boolean;
}

export interface UpdateAppointmentStatusPayload {
  status: "INPROGRESS" | "COMPLETED";
}

export interface CancelAppointmentPayload {
  cancelReason?: string;
}

export interface AppointmentListParams extends PaginationParams {
  status?: AppointmentStatus;
  paymentStatus?: PaymentStatus;
}
