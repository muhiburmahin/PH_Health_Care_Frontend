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

export interface Patient {
  id: string;
  userId: string;
  name: string;
  email: string;
  profilePhoto?: string | null;
  contactNumber?: string | null;
  address?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PatientHealthData {
  id: string;
  patientId: string;
  gender?: Gender | null;
  dateOfBirth?: string | null;
  bloodGroup?: BloodGroup | null;
  height?: number | null;
  weight?: number | null;
  allergies?: string | null;
  chronicConditions?: string | null;
  currentMedications?: string | null;
  emergencyContact?: string | null;
}

export interface MedicalReport {
  id: string;
  patientId: string;
  title: string;
  reportType: ReportType;
  fileUrl: string;
  description?: string | null;
  reportDate?: string | null;
  createdAt: string;
}

export interface UpdatePatientProfilePayload {
  name?: string;
  phone?: string;
  profilePhoto?: string;
  contactNumber?: string;
  address?: string;
}

export interface HealthDataPayload {
  gender?: Gender;
  dateOfBirth?: string;
  bloodGroup?: BloodGroup;
  height?: number;
  weight?: number;
  allergies?: string;
  chronicConditions?: string;
  currentMedications?: string;
  emergencyContact?: string;
}
