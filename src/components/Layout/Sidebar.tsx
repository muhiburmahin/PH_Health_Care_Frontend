"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  ClipboardList,
  CreditCard,
  FileText,
  HeartPulse,
  LayoutDashboard,
  Star,
  Stethoscope,
  User,
  Users,
} from "lucide-react";

import {
  getNavItemsForRole,
  type UserRole,
} from "@/constants/routes";
import { cn } from "@/lib/utils";

const NAV_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Overview: LayoutDashboard,
  Dashboard: LayoutDashboard,
  Appointments: Calendar,
  Schedules: Calendar,
  Prescriptions: FileText,
  "Medical Reports": ClipboardList,
  Profile: User,
  Doctors: Stethoscope,
  Patients: Users,
  Specialties: HeartPulse,
  Payments: CreditCard,
  Reviews: Star,
};

interface SidebarProps {
  role: UserRole;
  onNavigate?: () => void;
  className?: string;
}

export function Sidebar({ role, onNavigate, className }: SidebarProps) {
  const pathname = usePathname();
  const navItems = getNavItemsForRole(role);

  const checkActive = (href: string) => {
    if (href === "/patient" || href === "/doctor" || href === "/admin") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const roleLabel =
    role === "DOCTOR"
      ? "Doctor Panel"
      : role === "ADMIN" || role === "SUPER_ADMIN"
        ? "Admin Panel"
        : "Patient Panel";

  return (
    <aside
      className={cn(
        "flex h-full w-64 flex-col border-r border-brand-100 bg-white",
        className
      )}
    >
      <div className="border-b border-brand-100 px-5 py-5">
        <Link
          href="/"
          className="flex items-center gap-2"
          onClick={onNavigate}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-white">
            <HeartPulse className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-brand-700">PH Health Care</p>
            <p className="text-xs text-muted-foreground">{roleLabel}</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = NAV_ICONS[item.label] ?? LayoutDashboard;
          const active = checkActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-muted-foreground hover:bg-brand-50 hover:text-brand-700"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
