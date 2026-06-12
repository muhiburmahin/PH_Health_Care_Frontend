"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Calendar, Clock } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { InlineLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DASHBOARD_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { parseApiError } from "@/lib/api-error";
import { appointmentService, scheduleService } from "@/services";
import type { DoctorSchedule } from "@/types/doctor";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface BookAppointmentSectionProps {
  doctorId: string;
  doctorName: string;
  appointmentFee: number;
  isAvailable: boolean;
}

export function BookAppointmentSection({
  doctorId,
  doctorName,
  appointmentFee,
  isAvailable,
}: BookAppointmentSectionProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(
    null
  );
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSchedules = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await scheduleService.getDoctorSchedules(doctorId);
      setSchedules(response.data ?? []);
    } catch {
      setError("Failed to load available slots");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAvailable) {
      loadSchedules();
    } else {
      setIsLoading(false);
    }
  }, [doctorId, isAvailable]);

  const handleBook = async () => {
    if (!selectedScheduleId) {
      toast.error("Please select a time slot");
      return;
    }

    if (!isAuthenticated) {
      router.push(
        `${PUBLIC_ROUTES.login}?redirect=${encodeURIComponent(`/doctors/${doctorId}`)}`
      );
      return;
    }

    if (user?.role !== "PATIENT") {
      toast.error("Only patients can book appointments");
      return;
    }

    setIsBooking(true);
    try {
      const response = await appointmentService.bookAppointment({
        doctorId,
        scheduleId: selectedScheduleId,
        notes: notes.trim() || undefined,
      });
      toast.success(response.message ?? "Appointment booked successfully");
      router.push(DASHBOARD_ROUTES.patient.appointments);
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsBooking(false);
    }
  };

  if (!isAvailable) {
    return (
      <Card className="border-brand-100">
        <CardHeader>
          <CardTitle className="text-brand-800">Book Appointment</CardTitle>
          <CardDescription>
            {doctorName} is currently not accepting appointments
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="border-brand-100">
      <CardHeader>
        <CardTitle className="text-brand-800">Book Appointment</CardTitle>
        <CardDescription>
          Fee: ৳{appointmentFee} · Select an available slot below
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <InlineLoader />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadSchedules} />
        ) : schedules.length === 0 ? (
          <EmptyState
            title="No slots available"
            description="Check back later for new schedule slots"
          />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              {schedules.map((slot) => {
                const start = new Date(slot.startTime);
                const end = new Date(slot.endTime);
                const isSelected = selectedScheduleId === slot.scheduleId;

                return (
                  <button
                    key={slot.scheduleId}
                    type="button"
                    onClick={() => setSelectedScheduleId(slot.scheduleId)}
                    className={cn(
                      "rounded-lg border p-4 text-left transition-colors",
                      isSelected
                        ? "border-brand-500 bg-brand-50"
                        : "border-brand-100 hover:border-brand-300 hover:bg-brand-50/50"
                    )}
                  >
                    <div className="flex items-center gap-2 text-sm font-medium text-brand-800">
                      <Calendar className="h-4 w-4" />
                      {format(start, "EEE, MMM d, yyyy")}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      {format(start, "h:mm a")} – {format(end, "h:mm a")}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Input
                id="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Describe your symptoms or concerns"
              />
            </div>

            {!isAuthenticated ? (
              <div className="rounded-lg bg-brand-50 p-4 text-sm text-muted-foreground">
                Please{" "}
                <Link
                  href={`${PUBLIC_ROUTES.login}?redirect=${encodeURIComponent(`/doctors/${doctorId}`)}`}
                  className="font-medium text-brand-600 hover:underline"
                >
                  sign in
                </Link>{" "}
                or{" "}
                <Link
                  href={PUBLIC_ROUTES.register}
                  className="font-medium text-brand-600 hover:underline"
                >
                  register
                </Link>{" "}
                to book an appointment.
              </div>
            ) : user?.role !== "PATIENT" ? (
              <p className="text-sm text-amber-700">
                Only patient accounts can book appointments.
              </p>
            ) : null}

            <Button
              className="w-full"
              disabled={isBooking || !selectedScheduleId}
              onClick={handleBook}
            >
              {isBooking ? "Booking..." : "Book Appointment"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
