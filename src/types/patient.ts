export type BloodGroup =
  | "A_POSITIVE"
  | "A_NEGATIVE"
  | "B_POSITIVE"
  | "B_NEGATIVE"
  | "AB_POSITIVE"
  | "AB_NEGATIVE"
  | "O_POSITIVE"
  | "O_NEGATIVE";

export type Gender = "MALE" | "FEMALE" | "OTHER";

export type ReportType = "LAB" | "SCAN" | "XRAY" | "MRI" | "ULTRASOUND" | "OTHER";

export interface PatientProfile {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string | null;
  contactNumber?: string | null;
  address?: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    email: string;
    phone?: string | null;
    role: string;
    status: string;
    emailVerified: boolean;
    lastLoginAt?: string | null;
    createdAt: string;
  };
  healthData?: PatientHealthData | null;
  stats?: {
    appointments: number;
    prescriptions: number;
    medicalReports: number;
    reviews: number;
  };
}

export interface PatientHealthData {
  id: string;
  patientId: string;
  gender: Gender;
  dateOfBirth: string;
  bloodGroup: BloodGroup;
  hasAllergies?: boolean;
  allergyDetails?: string | null;
  hasDiabetes?: boolean;
  height: number;
  weight: number;
  smokingStatus?: boolean;
  dietaryPreferences?: string | null;
  pregnancyStatus?: boolean;
  mentalHealthHistory?: string | null;
  immunizationStatus?: string | null;
  hasPastSurgeries?: boolean;
  surgeryDetails?: string | null;
  recentAnxiety?: boolean;
  recentDepression?: boolean;
  maritalStatus?: string | null;
  emergencyContact?: string | null;
}

export interface MedicalReport {
  id: string;
  patientId: string;
  reportName: string;
  reportLink: string;
  reportType: ReportType;
  description?: string | null;
  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdatePatientProfilePayload {
  name?: string;
  profilePhoto?: string;
  contactNumber?: string;
  address?: string;
}

export interface HealthDataPayload {
  gender: Gender;
  dateOfBirth: string;
  bloodGroup: BloodGroup;
  height: number;
  weight: number;
  hasAllergies?: boolean;
  allergyDetails?: string;
  hasDiabetes?: boolean;
  smokingStatus?: boolean;
  dietaryPreferences?: string;
  pregnancyStatus?: boolean;
  mentalHealthHistory?: string;
  immunizationStatus?: string;
  hasPastSurgeries?: boolean;
  surgeryDetails?: string;
  recentAnxiety?: boolean;
  recentDepression?: boolean;
  maritalStatus?: string;
  emergencyContact?: string;
}

export interface CreateMedicalReportPayload {
  reportName: string;
  reportLink: string;
  reportType?: ReportType;
  description?: string;
}
