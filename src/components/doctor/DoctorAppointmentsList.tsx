"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FileText, Video } from "lucide-react";
import { toast } from "sonner";

import { Pagination, PaginationInfo } from "@/components/Layout";
import { PrescriptionFormModal } from "@/components/doctor/PrescriptionFormModal";
import { AppointmentCard } from "@/components/shared/AppointmentCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { parseApiError } from "@/lib/api-error";
import { appointmentService } from "@/services";
import type { Appointment, AppointmentStatus, PaginationMeta } from "@/types";

const PAGE_SIZE = 6;

export function DoctorAppointmentsList() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prescriptionTarget, setPrescriptionTarget] =
    useState<Appointment | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await appointmentService.getDoctorAppointments({
        page,
        limit: PAGE_SIZE,
        status:
          statusFilter === "all"
            ? undefined
            : (statusFilter as AppointmentStatus),
      });
      setAppointments(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load appointments");
    } finally {
      setIsLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const updateStatus = async (
    appointment: Appointment,
    status: "INPROGRESS" | "COMPLETED"
  ) => {
    setUpdatingId(appointment.id);
    try {
      const response = await appointmentService.updateAppointmentStatus(
        appointment.id,
        { status }
      );
      toast.success(response.message ?? `Marked as ${status}`);
      loadAppointments();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setUpdatingId(null);
    }
  };

  const canJoinVideo = (appointment: Appointment) =>
    appointment.paymentStatus === "PAID" &&
    (appointment.status === "SCHEDULED" || appointment.status === "INPROGRESS");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">Appointments</h2>
          <p className="text-muted-foreground">
            Manage patient visits and consultation status
          </p>
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="SCHEDULED">Scheduled</SelectItem>
            <SelectItem value="INPROGRESS">In progress</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="CANCELED">Canceled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <PageLoader text="Loading appointments..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadAppointments} />
      ) : appointments.length === 0 ? (
        <EmptyState title="No appointments" description="Patient bookings will appear here" />
      ) : (
        <>
          {meta && (
            <PaginationInfo
              currentPage={meta.page}
              totalPages={meta.totalPage}
              totalItems={meta.total}
              pageSize={meta.limit}
            />
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            {appointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                viewAs="doctor"
                actions={
                  <>
                    {appointment.status === "SCHEDULED" && (
                      <Button
                        size="sm"
                        disabled={updatingId === appointment.id}
                        onClick={() => updateStatus(appointment, "INPROGRESS")}
                      >
                        Start visit
                      </Button>
                    )}
                    {appointment.status === "INPROGRESS" && (
                      <Button
                        size="sm"
                        disabled={updatingId === appointment.id}
                        onClick={() => updateStatus(appointment, "COMPLETED")}
                      >
                        Complete
                      </Button>
                    )}
                    {canJoinVideo(appointment) && (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/doctor/video-call/${appointment.id}`}>
                          <Video className="h-4 w-4" />
                          Join video
                        </Link>
                      </Button>
                    )}
                    {appointment.status === "COMPLETED" && !appointment.prescription && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setPrescriptionTarget(appointment)}
                      >
                        <FileText className="h-4 w-4" />
                        Prescribe
                      </Button>
                    )}
                  </>
                }
              />
            ))}
          </div>
          {meta && meta.totalPage > 1 && (
            <Pagination
              currentPage={meta.page}
              totalPages={meta.totalPage}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      {prescriptionTarget && (
        <PrescriptionFormModal
          open={Boolean(prescriptionTarget)}
          onOpenChange={(open) => !open && setPrescriptionTarget(null)}
          appointment={prescriptionTarget}
          onSuccess={loadAppointments}
        />
      )}
    </div>
  );
}
