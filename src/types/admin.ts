import type { UserRole } from "@/constants/routes";
import type { PaginationParams } from "./api";
import type { UserStatus } from "./auth";
import type { Gender } from "./doctor";

export interface AdminDashboardStats {
  totalPatients: number;
  totalDoctors: number;
  totalAdmins: number;
  totalAppointments: number;
  scheduledAppointments: number;
  completedAppointments: number;
  totalSpecialties: number;
  blockedUsers: number;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface PlatformUserListParams extends PaginationParams {
  searchTerm?: string;
  role?: UserRole;
  status?: UserStatus;
}

export interface PatientListItem {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string | null;
  contactNumber?: string | null;
  createdAt: string;
  user: {
    id: string;
    status: string;
    emailVerified: boolean;
  };
  patientHealthData?: {
    bloodGroup?: string;
    gender?: string;
  } | null;
  _count?: {
    appointments: number;
  };
}

export interface SpecialtyRecord {
  id: string;
  title: string;
  description?: string | null;
  icon?: string | null;
  isDeleted?: boolean;
  doctorCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSpecialtyPayload {
  title: string;
  description?: string;
  icon?: string;
}

export interface UpdateSpecialtyPayload {
  title?: string;
  description?: string;
  icon?: string | null;
}

export interface CreateDoctorByAdminPayload {
  password: string;
  specialties: string[];
  doctor: {
    name: string;
    email: string;
    registrationNumber: string;
    experience: number;
    gender: Gender;
    appointmentFee: number;
    qualification: string;
    designation: string;
    currentWorkingPlace: string;
    profilePhoto?: string;
    contactNumber?: string;
    address?: string;
    bio?: string;
  };
}

export interface UpdateDoctorByAdminPayload {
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
  isAvailable?: boolean;
  specialties?: string[];
}
