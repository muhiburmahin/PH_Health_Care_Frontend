"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Ban,
  Calendar,
  CalendarCheck,
  Stethoscope,
  Users,
  UserCog,
} from "lucide-react";

import { ErrorState } from "@/components/shared/ErrorState";
import { StatCard } from "@/components/shared/StatCard";
import { PageLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { adminService } from "@/services";
import type { AdminDashboardStats } from "@/types";

export function AdminOverview() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await adminService.getDashboardStats();
      setStats(response.data ?? null);
    } catch {
      setError("Failed to load dashboard stats");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (isLoading) return <PageLoader text="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={loadStats} />;
  if (!stats) return <ErrorState message="No dashboard data available" />;

  const quickLinks = [
    { label: "Manage Doctors", href: DASHBOARD_ROUTES.admin.doctors },
    { label: "Manage Patients", href: DASHBOARD_ROUTES.admin.patients },
    { label: "View Appointments", href: DASHBOARD_ROUTES.admin.appointments },
    { label: "Manage Specialties", href: DASHBOARD_ROUTES.admin.specialties },
    { label: "Payment Records", href: DASHBOARD_ROUTES.admin.payments },
    { label: "Moderate Reviews", href: DASHBOARD_ROUTES.admin.reviews },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-brand-800">Admin Dashboard</h2>
        <p className="text-muted-foreground">
          Platform overview and quick access to management tools
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Patients"
          value={stats.totalPatients}
          icon={Users}
          description="Registered patients"
        />
        <StatCard
          title="Doctors"
          value={stats.totalDoctors}
          icon={Stethoscope}
          description="Active doctors"
        />
        <StatCard
          title="Appointments"
          value={stats.totalAppointments}
          icon={Calendar}
          description={`${stats.scheduledAppointments} scheduled`}
        />
        <StatCard
          title="Completed"
          value={stats.completedAppointments}
          icon={CalendarCheck}
          description="Finished consultations"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Specialties"
          value={stats.totalSpecialties}
          icon={Stethoscope}
          description="Medical specialties"
        />
        <StatCard
          title="Admins"
          value={stats.totalAdmins}
          icon={UserCog}
          description="Platform administrators"
        />
        <StatCard
          title="Blocked Users"
          value={stats.blockedUsers}
          icon={Ban}
          description="Accounts blocked"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {quickLinks.map((link) => (
            <Button key={link.href} variant="outline" asChild>
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
