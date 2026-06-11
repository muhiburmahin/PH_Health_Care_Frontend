/**
 * PH Health Care — Brand Color System
 *
 * Primary: Medical Teal — trust, cleanliness, healing
 * Use CSS variables / Tailwind classes in UI; use these constants for charts, PDFs, emails, etc.
 */
export const BRAND_COLORS = {
  primary: "#0D9488", // Medical Teal
  primaryDark: "#0F766E", // Hover / Active
  primaryLight: "#14B8A6", // Accent
  secondary: "#0891B2", // Medical Cyan
  success: "#059669", // Health Green
  backgroundTint: "#F0FDFA", // Soft Teal
} as const;

export const BRAND = {
  name: "Medical Teal",
  ...BRAND_COLORS,
  primarySoft: "#CCFBF1",
} as const;

export const BRAND_SCALE = {
  50: "#F0FDFA",
  100: "#CCFBF1",
  200: "#99F6E4",
  300: "#5EEAD4",
  400: "#2DD4BF",
  500: "#14B8A6",
  600: "#0D9488",
  700: "#0F766E",
  800: "#115E59",
  900: "#134E4A",
  950: "#042F2E",
} as const;

export const SEMANTIC_COLORS = {
  secondary: "#0891B2",
  accent: "#06B6D4",
  success: "#059669",
  warning: "#D97706",
  danger: "#DC2626",
  info: "#0284C7",
} as const;

export const BRAND_GRADIENT = {
  primary: "linear-gradient(135deg, #0D9488 0%, #0891B2 100%)",
  soft: "linear-gradient(180deg, #F0FDFA 0%, #FFFFFF 100%)",
} as const;
