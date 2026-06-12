import { NextResponse, type NextRequest } from "next/server";
import {
  getDashboardHome,
  PUBLIC_ROUTES,
  type UserRole,
} from "@/constants/routes";
import { decodeJwtPayload, isTokenExpired } from "@/lib/jwt";

const AUTH_ROUTES = [
  PUBLIC_ROUTES.login,
  PUBLIC_ROUTES.register,
  PUBLIC_ROUTES.forgotPassword,
];

const PROTECTED_PREFIXES = ["/patient", "/doctor", "/admin"] as const;

function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (pathname.startsWith("/patient")) return role === "PATIENT";
  if (pathname.startsWith("/doctor")) return role === "DOCTOR";
  if (pathname.startsWith("/admin"))
    return role === "ADMIN" || role === "SUPER_ADMIN";
  return true;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));
  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  let payload = accessToken ? decodeJwtPayload(accessToken) : null;
  const hasValidAccessToken =
    Boolean(payload) && accessToken && !isTokenExpired(accessToken);
  const hasSession = hasValidAccessToken || Boolean(refreshToken);

  if (isAuthRoute && hasSession && payload?.role) {
    return NextResponse.redirect(
      new URL(getDashboardHome(payload.role), request.url)
    );
  }

  if (isProtectedRoute) {
    if (!hasSession) {
      const loginUrl = new URL(PUBLIC_ROUTES.login, request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (!hasValidAccessToken && refreshToken) {
      return NextResponse.next();
    }

    if (payload?.role && !canAccessRoute(payload.role, pathname)) {
      return NextResponse.redirect(
        new URL(getDashboardHome(payload.role), request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/patient/:path*",
    "/doctor/:path*",
    "/admin/:path*",
    "/login",
    "/register",
    "/forgot-password",
  ],
};
