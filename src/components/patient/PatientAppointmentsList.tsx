"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Video } from "lucide-react";
import { toast } from "sonner";

import { Pagination, PaginationInfo } from "@/components/Layout";
import { PaymentActions } from "@/components/patient/PaymentActions";
import { ReviewModal } from "@/components/patient/ReviewModal";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseApiError } from "@/lib/api-error";
import { appointmentService } from "@/services";
import type { Appointment, AppointmentStatus, PaginationMeta } from "@/types";

const PAGE_SIZE = 6;

export function PatientAppointmentsList() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<Appointment | null>(null);

  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await appointmentService.getMyAppointments({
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

  const handleCancel = async () => {
    if (!cancelTarget) return;
    if (cancelReason.trim().length < 3) {
      toast.error("Please provide a cancel reason (min 3 characters)");
      return;
    }
    setIsCancelling(true);
    try {
      const response = await appointmentService.cancelAppointment(
        cancelTarget.id,
        { cancelReason: cancelReason.trim() }
      );
      toast.success(response.message ?? "Appointment cancelled");
      setCancelTarget(null);
      setCancelReason("");
      loadAppointments();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsCancelling(false);
    }
  };

  const canJoinVideo = (appointment: Appointment) =>
    appointment.paymentStatus === "PAID" &&
    (appointment.status === "SCHEDULED" || appointment.status === "INPROGRESS");

  const canPay = (appointment: Appointment) =>
    appointment.paymentStatus === "UNPAID" &&
    appointment.status !== "CANCELED";

  const canCancel = (appointment: Appointment) =>
    appointment.status === "SCHEDULED";

  const canReview = (appointment: Appointment) =>
    appointment.status === "COMPLETED" && !appointment.review;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">My Appointments</h2>
          <p className="text-muted-foreground">
            Manage bookings, payments, and video visits
          </p>
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter status" />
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
        <EmptyState
          title="No appointments found"
          description="Book your first appointment with a doctor"
          actionLabel="Find doctors"
          onAction={() => (window.location.href = "/doctors")}
        />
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
                viewAs="patient"
                actions={
                  <>
                    {canPay(appointment) && (
                      <PaymentActions appointmentId={appointment.id} />
                    )}
                    {canJoinVideo(appointment) && (
                      <Button asChild size="sm" variant="outline">
                        <Link
                          href={`/patient/video-call/${appointment.id}`}
                        >
                          <Video className="h-4 w-4" />
                          Join video
                        </Link>
                      </Button>
                    )}
                    {canCancel(appointment) && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setCancelTarget(appointment)}
                      >
                        Cancel
                      </Button>
                    )}
                    {canReview(appointment) && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setReviewTarget(appointment)}
                      >
                        Leave review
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

      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setCancelTarget(null);
            setCancelReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel appointment</DialogTitle>
            <DialogDescription>
              Please tell us why you&apos;re cancelling this appointment.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="cancelReason">Reason</Label>
            <Input
              id="cancelReason"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Schedule conflict"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCancelTarget(null);
                setCancelReason("");
              }}
            >
              Keep appointment
            </Button>
            <Button
              variant="destructive"
              disabled={isCancelling}
              onClick={handleCancel}
            >
              {isCancelling ? "Cancelling..." : "Cancel appointment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {reviewTarget && (
        <ReviewModal
          open={Boolean(reviewTarget)}
          onOpenChange={(open) => !open && setReviewTarget(null)}
          appointmentId={reviewTarget.id}
          doctorName={reviewTarget.doctor.name}
          onSuccess={loadAppointments}
        />
      )}
    </div>
  );
}
