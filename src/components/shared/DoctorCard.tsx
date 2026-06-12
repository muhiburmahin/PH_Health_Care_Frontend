import Link from "next/link";
import { MapPin, Star, Stethoscope } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { Doctor } from "@/types";

interface DoctorCardProps {
  doctor: Doctor;
  className?: string;
}

export function DoctorCard({ doctor, className }: DoctorCardProps) {
  const initials = doctor.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Card className={cn("border-brand-100 transition-shadow hover:shadow-md", className)}>
      <CardHeader className="flex flex-row items-start gap-4 space-y-0">
        <Avatar className="h-16 w-16 border-2 border-brand-100">
          <AvatarImage src={doctor.profilePhoto ?? undefined} alt={doctor.name} />
          <AvatarFallback className="bg-brand-50 text-brand-700">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-brand-800">{doctor.name}</h3>
          <p className="text-sm text-muted-foreground">{doctor.designation}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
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
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {doctor.averageRating.toFixed(1)} ({doctor.totalReviews})
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Stethoscope className="h-4 w-4 shrink-0 text-brand-500" />
          <span className="truncate">
            {doctor.specialties.map((s) => s.title).join(", ") || "General"}
          </span>
        </div>
        {doctor.currentWorkingPlace && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0 text-brand-500" />
            <span className="truncate">{doctor.currentWorkingPlace}</span>
          </div>
        )}
        <p className="text-lg font-semibold text-brand-700">
          ৳{doctor.appointmentFee}
          <span className="text-sm font-normal text-muted-foreground">
            {" "}
            / appointment
          </span>
        </p>
      </CardContent>

      <CardFooter>
        <Button asChild className="w-full">
          <Link href={`${PUBLIC_ROUTES.doctors}/${doctor.id}`}>
            View Profile
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
