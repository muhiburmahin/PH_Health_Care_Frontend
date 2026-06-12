"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bell, LogOut, Menu, X } from "lucide-react";

import { Sidebar } from "@/components/Layout/Sidebar";
import { Button } from "@/components/ui/button";
import {
  getNavItemsForRole,
  getRoleFromPath,
  PUBLIC_ROUTES,
} from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { layoutUser, logout, isAuthenticated } = useAuth();

  const role = getRoleFromPath(pathname);
  if (!role) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  const navItems = getNavItemsForRole(role);
  const currentPage =
    navItems.find((item) => pathname === item.href)?.label ??
    navItems.find((item) => pathname.startsWith(`${item.href}/`))?.label ??
    "Dashboard";

  return (
    <div className="flex min-h-screen bg-brand-50/50">
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/40 transition-opacity md:hidden",
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setSidebarOpen(false)}
        aria-hidden
      />

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 transform transition-transform duration-200 md:static md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Sidebar role={role} onNavigate={() => setSidebarOpen(false)} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-100 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              {sidebarOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
            <div>
              <h1 className="text-lg font-semibold text-brand-800">
                {currentPage}
              </h1>
              <p className="text-xs text-muted-foreground capitalize">
                {role.toLowerCase().replace("_", " ")} dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </Button>
            {isAuthenticated && layoutUser ? (
              <div className="flex items-center gap-2">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-medium">{layoutUser.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {layoutUser.email}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => logout()}
                  aria-label="Logout"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </div>
            ) : (
              <Button asChild variant="outline" size="sm">
                <Link href={PUBLIC_ROUTES.login}>
                  <LogOut className="h-4 w-4 rotate-180" />
                  Login
                </Link>
              </Button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
