"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import {
  Calendar,
  ClipboardList,
  FileText,
  Pill,
  Stethoscope,
} from "lucide-react";

import { ErrorState } from "@/components/shared/ErrorState";
import { StatCard } from "@/components/shared/StatCard";
import { PageLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import {
  appointmentService,
  notificationService,
  patientService,
} from "@/services";
import type { Appointment } from "@/types";

export function PatientOverview() {
  const [stats, setStats] = useState({
    appointments: 0,
    prescriptions: 0,
    medicalReports: 0,
    unreadNotifications: 0,
  });
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [profileRes, appointmentsRes, unreadRes] = await Promise.all([
        patientService.getMyProfile(),
        appointmentService.getMyAppointments({ limit: 5, status: "SCHEDULED" }),
        notificationService.getUnreadCount(),
      ]);

      const profile = profileRes.data;
      const appointments = appointmentsRes.data ?? [];

      setStats({
        appointments: profile?.stats?.appointments ?? 0,
        prescriptions: profile?.stats?.prescriptions ?? 0,
        medicalReports: profile?.stats?.medicalReports ?? 0,
        unreadNotifications: unreadRes.data?.unreadCount ?? 0,
      });
      setUpcoming(
        appointments
          .filter((a) => new Date(a.schedule.startTime) >= new Date())
          .slice(0, 3)
      );
    } catch {
      setError("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) return <PageLoader text="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-brand-800">Welcome back</h2>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your health activity
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Appointments"
          value={stats.appointments}
          icon={Calendar}
          description="Total bookings"
        />
        <StatCard
          title="Prescriptions"
          value={stats.prescriptions}
          icon={Pill}
          description="From your doctors"
        />
        <StatCard
          title="Medical Reports"
          value={stats.medicalReports}
          icon={FileText}
          description="Uploaded documents"
        />
        <StatCard
          title="Notifications"
          value={stats.unreadNotifications}
          icon={ClipboardList}
          description="Unread messages"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-brand-100 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-brand-800">Upcoming Appointments</CardTitle>
            <Button asChild variant="outline" size="sm">
              <Link href={DASHBOARD_ROUTES.patient.appointments}>View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcoming.length === 0 ? (
              <div className="rounded-lg border border-dashed border-brand-200 p-8 text-center">
                <Stethoscope className="mx-auto mb-3 h-8 w-8 text-brand-400" />
                <p className="text-muted-foreground">No upcoming appointments</p>
                <Button asChild className="mt-4" size="sm">
                  <Link href="/doctors">Find a doctor</Link>
                </Button>
              </div>
            ) : (
              upcoming.map((appointment) => (
                <div
                  key={appointment.id}
                  className="rounded-lg border border-brand-100 p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-brand-800">
                        Dr. {appointment.doctor.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(
                          new Date(appointment.schedule.startTime),
                          "EEE, MMM d · h:mm a"
                        )}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link
                        href={DASHBOARD_ROUTES.patient.appointments}
                      >
                        Details
                      </Link>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-brand-100">
          <CardHeader>
            <CardTitle className="text-brand-800">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/doctors">
                <Stethoscope className="h-4 w-4" />
                Book appointment
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href={DASHBOARD_ROUTES.patient.prescriptions}>
                <Pill className="h-4 w-4" />
                My prescriptions
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href={DASHBOARD_ROUTES.patient.medicalReports}>
                <FileText className="h-4 w-4" />
                Medical reports
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href={DASHBOARD_ROUTES.patient.profile}>
                <ClipboardList className="h-4 w-4" />
                Edit profile
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
