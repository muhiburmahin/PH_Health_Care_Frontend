import type { LucideIcon } from "lucide-react";

export type UserRole = "PATIENT" | "DOCTOR" | "ADMIN" | "SUPER_ADMIN";

export interface LayoutUser {
  name: string;
  email: string;
  role: UserRole;
  profilePhoto?: string | null;
}

export interface NavItem {
  label: string;
  href: string;
  icon?: LucideIcon;
}

export const PUBLIC_ROUTES = {
  home: "/",
  doctors: "/doctors",
  specialties: "/specialties",
  about: "/about",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
} as const;

export const DASHBOARD_ROUTES = {
  patient: {
    overview: "/patient",
    appointments: "/patient/appointments",
    prescriptions: "/patient/prescriptions",
    medicalReports: "/patient/medical-reports",
    profile: "/patient/profile",
  },
  doctor: {
    overview: "/doctor",
    appointments: "/doctor/appointments",
    schedules: "/doctor/schedules",
    prescriptions: "/doctor/prescriptions",
    reviews: "/doctor/reviews",
    profile: "/doctor/profile",
  },
  admin: {
    overview: "/admin",
    doctors: "/admin/doctors",
    patients: "/admin/patients",
    appointments: "/admin/appointments",
    specialties: "/admin/specialties",
    payments: "/admin/payments",
    reviews: "/admin/reviews",
  },
} as const;

export const PUBLIC_NAV: NavItem[] = [
  { label: "Home", href: PUBLIC_ROUTES.home },
  { label: "Doctors", href: PUBLIC_ROUTES.doctors },
  { label: "Specialties", href: PUBLIC_ROUTES.specialties },
  { label: "About", href: PUBLIC_ROUTES.about },
];

export const PATIENT_NAV: NavItem[] = [
  { label: "Overview", href: DASHBOARD_ROUTES.patient.overview },
  { label: "Appointments", href: DASHBOARD_ROUTES.patient.appointments },
  { label: "Prescriptions", href: DASHBOARD_ROUTES.patient.prescriptions },
  { label: "Medical Reports", href: DASHBOARD_ROUTES.patient.medicalReports },
  { label: "Profile", href: DASHBOARD_ROUTES.patient.profile },
];

export const DOCTOR_NAV: NavItem[] = [
  { label: "Overview", href: DASHBOARD_ROUTES.doctor.overview },
  { label: "Appointments", href: DASHBOARD_ROUTES.doctor.appointments },
  { label: "Schedules", href: DASHBOARD_ROUTES.doctor.schedules },
  { label: "Prescriptions", href: DASHBOARD_ROUTES.doctor.prescriptions },
  { label: "Reviews", href: DASHBOARD_ROUTES.doctor.reviews },
  { label: "Profile", href: DASHBOARD_ROUTES.doctor.profile },
];

export const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: DASHBOARD_ROUTES.admin.overview },
  { label: "Doctors", href: DASHBOARD_ROUTES.admin.doctors },
  { label: "Patients", href: DASHBOARD_ROUTES.admin.patients },
  { label: "Appointments", href: DASHBOARD_ROUTES.admin.appointments },
  { label: "Specialties", href: DASHBOARD_ROUTES.admin.specialties },
  { label: "Payments", href: DASHBOARD_ROUTES.admin.payments },
  { label: "Reviews", href: DASHBOARD_ROUTES.admin.reviews },
];

export function getDashboardHome(role: UserRole): string {
  switch (role) {
    case "DOCTOR":
      return DASHBOARD_ROUTES.doctor.overview;
    case "ADMIN":
    case "SUPER_ADMIN":
      return DASHBOARD_ROUTES.admin.overview;
    default:
      return DASHBOARD_ROUTES.patient.overview;
  }
}

export function getRoleFromPath(pathname: string): UserRole | null {
  if (pathname.startsWith("/admin")) return "ADMIN";
  if (pathname.startsWith("/doctor")) return "DOCTOR";
  if (pathname.startsWith("/patient")) return "PATIENT";
  return null;
}

export function getNavItemsForRole(role: UserRole): NavItem[] {
  switch (role) {
    case "DOCTOR":
      return DOCTOR_NAV;
    case "ADMIN":
    case "SUPER_ADMIN":
      return ADMIN_NAV;
    default:
      return PATIENT_NAV;
  }
}
