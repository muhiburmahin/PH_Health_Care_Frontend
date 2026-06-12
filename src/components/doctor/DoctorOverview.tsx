"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { format, isToday, isTomorrow } from "date-fns";
import { Calendar, Pill, Star, Users } from "lucide-react";

import { ErrorState } from "@/components/shared/ErrorState";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PageLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { appointmentService, doctorService } from "@/services";
import type { Appointment, Doctor } from "@/types";

export function DoctorOverview() {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [profileRes, appointmentsRes] = await Promise.all([
        doctorService.getMyProfile(),
        appointmentService.getDoctorAppointments({ limit: 20 }),
      ]);
      setDoctor(profileRes.data ?? null);
      const all = appointmentsRes.data ?? [];
      setTodayAppointments(
        all.filter((a) => {
          const d = new Date(a.schedule.startTime);
          return (
            a.status !== "CANCELED" &&
            (isToday(d) || isTomorrow(d))
          );
        })
      );
    } catch {
      setError("Failed to load dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) return <PageLoader text="Loading dashboard..." />;
  if (error || !doctor) {
    return <ErrorState message={error ?? "Profile not found"} onRetry={loadData} />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">
            Welcome, Dr. {doctor.name.split(" ")[0]}
          </h2>
          <p className="text-muted-foreground">{doctor.designation}</p>
        </div>
        <span
          className={`inline-flex rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
            doctor.isAvailable
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-gray-200 bg-gray-50 text-gray-600"
          }`}
        >
          {doctor.isAvailable ? "Accepting patients" : "Unavailable"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Appointments"
          value={doctor.stats?.appointments ?? 0}
          icon={Calendar}
        />
        <StatCard
          title="Prescriptions"
          value={doctor.stats?.prescriptions ?? 0}
          icon={Pill}
        />
        <StatCard
          title="Reviews"
          value={doctor.totalReviews}
          icon={Star}
          description={`${doctor.averageRating.toFixed(1)} avg rating`}
        />
        <StatCard
          title="Fee"
          value={`৳${doctor.appointmentFee}`}
          icon={Users}
          description="Per appointment"
        />
      </div>

      <Card className="border-brand-100">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-brand-800">Today & Tomorrow</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link href={DASHBOARD_ROUTES.doctor.appointments}>View all</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {todayAppointments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No upcoming appointments for today or tomorrow
            </p>
          ) : (
            todayAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex flex-col gap-2 rounded-lg border border-brand-100 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-brand-800">
                    {appointment.patient.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(
                      new Date(appointment.schedule.startTime),
                      "EEE, MMM d · h:mm a"
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={appointment.status} />
                  <Button asChild size="sm" variant="outline">
                    <Link href={DASHBOARD_ROUTES.doctor.appointments}>
                      Manage
                    </Link>
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
