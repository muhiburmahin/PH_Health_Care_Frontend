import type { UserRole } from "@/constants/routes";

export type UserStatus = "ACTIVE" | "BLOCKED" | "DELETED";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  image?: string | null;
  needPasswordChange?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  patient?: AuthPatientProfile | null;
  doctor?: DoctorProfile | null;
  admin?: AdminProfile | null;
}

export interface AuthPatientProfile {
  id: string;
  profilePhoto?: string | null;
  contactNumber?: string | null;
  address?: string | null;
  createdAt?: string;
}

export interface DoctorProfile {
  id: string;
  profilePhoto?: string | null;
  contactNumber?: string | null;
  address?: string | null;
  bio?: string | null;
  registrationNumber?: string;
  experience?: number;
  gender?: string;
  appointmentFee?: number;
  qualification?: string;
  designation?: string;
  currentWorkingPlace?: string;
  averageRating?: number;
  totalReviews?: number;
  isAvailable?: boolean;
  specialties?: { specialty: { id: string; title: string; icon?: string | null } }[];
}

export interface AdminProfile {
  id: string;
  profilePhoto?: string | null;
  contactNumber?: string | null;
  bio?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

export interface VerifyEmailPayload {
  email: string;
  otp: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenResponse {
  user: AuthUser;
  accessToken: string;
}
