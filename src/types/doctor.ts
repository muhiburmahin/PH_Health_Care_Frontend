import type { PaginationParams } from "./api";

export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface Specialty {
  id: string;
  title: string;
  description?: string | null;
  icon?: string | null;
}

export interface DoctorSchedule {
  scheduleId: string;
  doctorId?: string;
  startTime: string;
  endTime: string;
  isBooked?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateDoctorProfilePayload {
  name?: string;
  profilePhoto?: string;
  contactNumber?: string;
  address?: string;
  bio?: string;
  experience?: number;
  gender?: Gender;
  appointmentFee?: number;
  qualification?: string;
  currentWorkingPlace?: string;
  designation?: string;
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string | null;
  contactNumber?: string | null;
  address?: string | null;
  bio?: string | null;
  registrationNumber: string;
  experience: number;
  gender: Gender;
  appointmentFee: number;
  qualification: string;
  currentWorkingPlace: string;
  designation: string;
  averageRating: number;
  totalReviews: number;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    email: string;
    role: string;
    status: string;
    emailVerified: boolean;
    lastLoginAt?: string | null;
  };
  specialties: Specialty[];
  upcomingSchedules?: DoctorSchedule[];
  stats?: {
    appointments: number;
    reviews: number;
    prescriptions: number;
  };
}

export interface DoctorListParams extends PaginationParams {
  searchTerm?: string;
  specialty?: string;
  isAvailable?: boolean;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string | null;
  isVisible: boolean;
  createdAt: string;
  patient?: {
    id: string;
    name: string;
    profilePhoto?: string | null;
  };
  doctor?: {
    id: string;
    name: string;
    profilePhoto?: string | null;
    designation?: string;
  };
}
