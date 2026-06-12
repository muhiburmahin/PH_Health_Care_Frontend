import { api } from "@/lib/axios";
import type {
  ApiResponse,
  CreateMedicalReportPayload,
  HealthDataPayload,
  MedicalReport,
  PaginationParams,
  PatientListItem,
  PatientProfile,
  UpdatePatientProfilePayload,
} from "@/types";

export const patientService = {
  async getPatients(params?: PaginationParams & { searchTerm?: string }) {
    const { data } = await api.get<ApiResponse<PatientListItem[]>>(
      "/patients",
      { params }
    );
    return data;
  },

  async getPatientById(id: string) {
    const { data } = await api.get<ApiResponse<PatientProfile>>(
      `/patients/${id}`
    );
    return data;
  },

  async deletePatient(id: string) {
    const { data } = await api.delete<ApiResponse<null>>(`/patients/${id}`);
    return data;
  },

  async getMyProfile() {
    const { data } = await api.get<ApiResponse<PatientProfile>>(
      "/patients/me/profile"
    );
    return data;
  },

  async updateProfile(payload: UpdatePatientProfilePayload) {
    const { data } = await api.patch<ApiResponse<PatientProfile>>(
      "/patients/me/profile",
      payload
    );
    return data;
  },

  async createHealthData(payload: HealthDataPayload) {
    const { data } = await api.post<ApiResponse<PatientProfile>>(
      "/patients/me/health-data",
      payload
    );
    return data;
  },

  async updateHealthData(payload: Partial<HealthDataPayload>) {
    const { data } = await api.patch<ApiResponse<PatientProfile>>(
      "/patients/me/health-data",
      payload
    );
    return data;
  },

  async getMedicalReports(params?: PaginationParams) {
    const { data } = await api.get<ApiResponse<MedicalReport[]>>(
      "/patients/me/medical-reports",
      { params }
    );
    return data;
  },

  async addMedicalReport(payload: CreateMedicalReportPayload) {
    const { data } = await api.post<ApiResponse<MedicalReport>>(
      "/patients/me/medical-reports",
      payload
    );
    return data;
  },

  async deleteMedicalReport(reportId: string) {
    const { data } = await api.delete<ApiResponse<null>>(
      `/patients/me/medical-reports/${reportId}`
    );
    return data;
  },

  async getMyPrescriptions() {
    const { data } = await api.get<ApiResponse<import("@/types").Prescription[]>>(
      "/patients/me/prescriptions"
    );
    return data;
  },
};
