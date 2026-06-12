import type { ReactNode } from "react";
import { Calendar, Clock, User } from "lucide-react";
import { format } from "date-fns";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Appointment } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface AppointmentCardProps {
  appointment: Appointment;
  viewAs?: "patient" | "doctor" | "admin";
  actions?: ReactNode;
  className?: string;
}

export function AppointmentCard({
  appointment,
  viewAs = "patient",
  actions,
  className,
}: AppointmentCardProps) {
  const person =
    viewAs === "doctor" ? appointment.patient : appointment.doctor;

  const initials = person.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const startTime = new Date(appointment.schedule.startTime);
  const endTime = new Date(appointment.schedule.endTime);

  return (
    <Card className={cn("border-brand-100", className)}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-11 w-11 border border-brand-100">
            <AvatarImage
              src={person.profilePhoto ?? undefined}
              alt={person.name}
            />
            <AvatarFallback className="bg-brand-50 text-brand-700 text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-brand-800">{person.name}</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <User className="h-3 w-3" />
              {viewAs === "doctor" ? "Patient" : "Doctor"}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <StatusBadge status={appointment.status} type="appointment" />
          <StatusBadge status={appointment.paymentStatus} type="payment" />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4 text-brand-500" />
          {format(startTime, "EEE, MMM d, yyyy")}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4 text-brand-500" />
          {format(startTime, "h:mm a")} – {format(endTime, "h:mm a")}
        </div>
        {appointment.notes && (
          <p className="rounded-md bg-brand-50/50 px-3 py-2 text-sm text-muted-foreground">
            {appointment.notes}
          </p>
        )}
        {actions && <div className="flex flex-wrap gap-2 pt-1">{actions}</div>}
      </CardContent>
    </Card>
  );
}
