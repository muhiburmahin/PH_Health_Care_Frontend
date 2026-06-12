import type { PaginationParams } from "./api";

export type PrescriptionStatus = "ACTIVE" | "EXPIRED" | "ARCHIVED";

export interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

export interface Prescription {
  id: string;
  instructions: string;
  diagnosis?: string | null;
  followUpDate?: string | null;
  status: PrescriptionStatus;
  medicines: Medicine[];
  createdAt: string;
  updatedAt: string;
  appointment: {
    id: string;
    status: string;
    paymentStatus: string;
    createdAt: string;
    schedule: { startTime: string; endTime: string };
  };
  patient: {
    id: string;
    name: string;
    email: string;
    profilePhoto?: string | null;
    contactNumber?: string | null;
  };
  doctor: {
    id: string;
    name: string;
    email: string;
    profilePhoto?: string | null;
    designation?: string;
    qualification?: string;
  };
}

export interface PrescriptionListParams extends PaginationParams {
  status?: PrescriptionStatus;
}
