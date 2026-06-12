export type {
  ApiResponse,
  ApiErrorResponse,
  ApiErrorSource,
  PaginationMeta,
  PaginationParams,
} from "./api";

export type {
  AuthUser,
  AuthPatientProfile,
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
  UpdateDoctorProfilePayload,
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
  PatientProfile,
  PatientHealthData,
  MedicalReport,
  ReportType,
  BloodGroup,
  Gender,
  UpdatePatientProfilePayload,
  HealthDataPayload,
  CreateMedicalReportPayload,
} from "./patient";

export type {
  Prescription,
  PrescriptionStatus,
  Medicine,
  PrescriptionListParams,
} from "./prescription";

export type {
  Payment,
  StripeCheckoutResponse,
  SslcommerzSessionResponse,
} from "./payment";

export type { Notification, NotificationType } from "./notification";

export type { VideoCallToken } from "./video";

export type {
  AdminDashboardStats,
  PlatformUser,
  PlatformUserListParams,
  PatientListItem,
  SpecialtyRecord,
  CreateSpecialtyPayload,
  UpdateSpecialtyPayload,
  CreateDoctorByAdminPayload,
  UpdateDoctorByAdminPayload,
} from "./admin";
