"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

import { DoctorCard } from "@/components/shared/DoctorCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { doctorService } from "@/services";
import type { Doctor } from "@/types";

export function FeaturedDoctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDoctors = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await doctorService.getDoctors({
        limit: 6,
        isAvailable: true,
        sortBy: "averageRating",
        sortOrder: "desc",
      });
      setDoctors(response.data ?? []);
    } catch {
      setError("Failed to load featured doctors");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  if (isLoading) {
    return <PageLoader text="Loading doctors..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDoctors} />;
  }

  if (doctors.length === 0) {
    return null;
  }

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-bold text-brand-800">
              Featured Doctors
            </h2>
            <p className="mt-2 text-muted-foreground">
              Top-rated specialists ready to help you
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href={PUBLIC_ROUTES.doctors}>
              View all doctors
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      </div>
    </section>
  );
}
