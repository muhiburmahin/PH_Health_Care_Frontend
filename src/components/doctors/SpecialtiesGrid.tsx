"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Stethoscope, Users } from "lucide-react";

import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/Layout/Loader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { doctorService } from "@/services";
import type { Doctor } from "@/types";

interface SpecialtyGroup {
  title: string;
  count: number;
  doctors: Doctor[];
}

export function SpecialtiesGrid() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDoctors = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await doctorService.getDoctors({ limit: 100 });
      setDoctors(response.data ?? []);
    } catch {
      setError("Failed to load specialties");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const specialtyGroups = useMemo(() => {
    const map = new Map<string, SpecialtyGroup>();

    doctors.forEach((doctor) => {
      doctor.specialties.forEach((specialty) => {
        const existing = map.get(specialty.title);
        if (existing) {
          existing.count += 1;
          existing.doctors.push(doctor);
        } else {
          map.set(specialty.title, {
            title: specialty.title,
            count: 1,
            doctors: [doctor],
          });
        }
      });
    });

    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [doctors]);

  if (isLoading) {
    return <PageLoader text="Loading specialties..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDoctors} />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-brand-800">Medical Specialties</h1>
        <p className="mt-2 text-muted-foreground">
          Explore doctors by their area of expertise
        </p>
      </div>

      {specialtyGroups.length === 0 ? (
        <p className="text-center text-muted-foreground">
          No specialties available yet
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {specialtyGroups.map((group) => (
            <Link
              key={group.title}
              href={`${PUBLIC_ROUTES.doctors}?specialty=${encodeURIComponent(group.title)}`}
            >
              <Card className="h-full border-brand-100 transition-shadow hover:shadow-md">
                <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Stethoscope className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-brand-800">
                      {group.title}
                    </CardTitle>
                    <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-3.5 w-3.5" />
                      {group.count} doctor{group.count !== 1 ? "s" : ""}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {group.doctors
                      .slice(0, 3)
                      .map((doctor) => doctor.name)
                      .join(", ")}
                    {group.count > 3 ? "..." : ""}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
