export type {
  ApiResponse,
  ApiErrorResponse,
  ApiErrorSource,
  PaginationMeta,
  PaginationParams,
} from "./api";

export type {
  AuthUser,
  PatientProfile,
  DoctorProfile,
  AdminProfile,
  UserStatus,
  LoginPayload,
  RegisterPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
  AuthTokens,
  LoginResponse,
  RefreshTokenResponse,
} from "./auth";

export type {
  Doctor,
  Specialty,
  DoctorSchedule,
  DoctorListParams,
  Review,
  Gender as DoctorGender,
} from "./doctor";

export type {
  Appointment,
  AppointmentStatus,
  PaymentStatus,
  AppointmentPatient,
  AppointmentDoctor,
  AppointmentSchedule,
  AppointmentPayment,
  BookAppointmentPayload,
  UpdateAppointmentStatusPayload,
  CancelAppointmentPayload,
  AppointmentListParams,
} from "./appointment";

export type {
  Patient,
  PatientHealthData,
  MedicalReport,
  ReportType,
  BloodGroup,
  Gender,
  UpdatePatientProfilePayload,
  HealthDataPayload,
} from "./patient";
