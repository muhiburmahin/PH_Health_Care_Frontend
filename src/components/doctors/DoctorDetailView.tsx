"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Briefcase,
  GraduationCap,
  MapPin,
  Star,
  Stethoscope,
} from "lucide-react";

import { BookAppointmentSection } from "@/components/doctors/BookAppointmentSection";
import { DoctorReviewsSection } from "@/components/doctors/DoctorReviewsSection";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/Layout/Loader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { doctorService } from "@/services";
import type { Doctor } from "@/types";
import { cn } from "@/lib/utils";

interface DoctorDetailViewProps {
  doctorId: string;
}

export function DoctorDetailView({ doctorId }: DoctorDetailViewProps) {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDoctor = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await doctorService.getDoctorById(doctorId);
      setDoctor(response.data ?? null);
    } catch {
      setError("Doctor not found or failed to load");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDoctor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId]);

  if (isLoading) {
    return <PageLoader text="Loading doctor profile..." />;
  }

  if (error || !doctor) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState
          title="Doctor not found"
          message={error ?? "This doctor profile could not be loaded"}
          onRetry={loadDoctor}
        />
        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link href={PUBLIC_ROUTES.doctors}>
              <ArrowLeft className="h-4 w-4" />
              Back to doctors
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const initials = doctor.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="mb-6">
        <Link href={PUBLIC_ROUTES.doctors}>
          <ArrowLeft className="h-4 w-4" />
          Back to doctors
        </Link>
      </Button>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-brand-100">
            <CardContent className="flex flex-col gap-6 p-6 sm:flex-row">
              <Avatar className="h-28 w-28 border-4 border-brand-100">
                <AvatarImage
                  src={doctor.profilePhoto ?? undefined}
                  alt={doctor.name}
                />
                <AvatarFallback className="bg-brand-50 text-2xl text-brand-700">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-3">
                <div>
                  <h1 className="text-3xl font-bold text-brand-800">
                    {doctor.name}
                  </h1>
                  <p className="text-lg text-muted-foreground">
                    {doctor.designation}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      doctor.isAvailable
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-gray-200 bg-gray-50 text-gray-600"
                    )}
                  >
                    {doctor.isAvailable ? "Available" : "Unavailable"}
                  </Badge>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {doctor.averageRating.toFixed(1)} ({doctor.totalReviews}{" "}
                    reviews)
                  </span>
                </div>
                <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-brand-500" />
                    {doctor.qualification}
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-brand-500" />
                    {doctor.experience} years experience
                  </div>
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-brand-500" />
                    {doctor.specialties.map((s) => s.title).join(", ") ||
                      "General"}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-brand-500" />
                    {doctor.currentWorkingPlace}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {doctor.bio && (
            <Card className="border-brand-100">
              <CardHeader>
                <CardTitle className="text-brand-800">About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {doctor.bio}
                </p>
              </CardContent>
            </Card>
          )}

          <Card className="border-brand-100">
            <CardHeader>
              <CardTitle className="text-brand-800">Specialties</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {doctor.specialties.length > 0 ? (
                doctor.specialties.map((specialty) => (
                  <Badge
                    key={specialty.id}
                    variant="outline"
                    className="border-brand-200 bg-brand-50 text-brand-700"
                  >
                    {specialty.title}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No specialties listed
                </p>
              )}
            </CardContent>
          </Card>

          <DoctorReviewsSection doctorId={doctor.id} />
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <BookAppointmentSection
              doctorId={doctor.id}
              doctorName={doctor.name}
              appointmentFee={doctor.appointmentFee}
              isAvailable={doctor.isAvailable}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
