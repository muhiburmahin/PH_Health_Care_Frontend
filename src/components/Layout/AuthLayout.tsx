import Link from "next/link";
import { HeartPulse } from "lucide-react";

import { PUBLIC_ROUTES } from "@/constants/routes";

interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export function AuthLayout({
  children,
  title,
  subtitle,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-brand-50">
      <header className="border-b border-brand-100 bg-white px-4 py-4 sm:px-6">
        <Link href={PUBLIC_ROUTES.home} className="inline-flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-gradient text-white">
            <HeartPulse className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-brand-700">PH Health Care</span>
        </Link>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          {(title || subtitle) && (
            <div className="space-y-2 text-center">
              {title && (
                <h1 className="text-2xl font-bold text-brand-800">{title}</h1>
              )}
              {subtitle && (
                <p className="text-sm text-muted-foreground">{subtitle}</p>
              )}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
