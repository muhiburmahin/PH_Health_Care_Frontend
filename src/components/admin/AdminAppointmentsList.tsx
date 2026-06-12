"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";

import { Pagination, PaginationInfo } from "@/components/Layout";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { appointmentService } from "@/services";
import type {
  Appointment,
  AppointmentStatus,
  PaginationMeta,
  PaymentStatus,
} from "@/types";

const PAGE_SIZE = 10;

export function AdminAppointmentsList() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await appointmentService.getAllAppointments({
        page,
        limit: PAGE_SIZE,
        status:
          statusFilter === "all"
            ? undefined
            : (statusFilter as AppointmentStatus),
        paymentStatus:
          paymentFilter === "all"
            ? undefined
            : (paymentFilter as PaymentStatus),
      });
      setAppointments(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load appointments");
    } finally {
      setIsLoading(false);
    }
  }, [page, statusFilter, paymentFilter]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">Appointments</h2>
          <p className="text-muted-foreground">
            All platform appointments and payment status
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="SCHEDULED">Scheduled</SelectItem>
              <SelectItem value="INPROGRESS">In Progress</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="CANCELED">Canceled</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={paymentFilter}
            onValueChange={(v) => {
              setPaymentFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Payment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All payments</SelectItem>
              <SelectItem value="PAID">Paid</SelectItem>
              <SelectItem value="UNPAID">Unpaid</SelectItem>
              <SelectItem value="FAILED">Failed</SelectItem>
              <SelectItem value="REFUNDED">Refunded</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        columns={[
          {
            key: "patient",
            header: "Patient",
            cell: (row) => (
              <div>
                <p className="font-medium">{row.patient.name}</p>
                <p className="text-xs text-muted-foreground">
                  {row.patient.email}
                </p>
              </div>
            ),
          },
          {
            key: "doctor",
            header: "Doctor",
            cell: (row) => row.doctor.name,
          },
          {
            key: "schedule",
            header: "Schedule",
            cell: (row) => (
              <div className="text-sm">
                <p>{format(new Date(row.schedule.startTime), "MMM d, yyyy")}</p>
                <p className="text-muted-foreground">
                  {format(new Date(row.schedule.startTime), "h:mm a")} –{" "}
                  {format(new Date(row.schedule.endTime), "h:mm a")}
                </p>
              </div>
            ),
          },
          {
            key: "status",
            header: "Status",
            cell: (row) => (
              <StatusBadge status={row.status} type="appointment" />
            ),
          },
          {
            key: "payment",
            header: "Payment",
            cell: (row) => (
              <StatusBadge status={row.paymentStatus} type="payment" />
            ),
          },
        ]}
        data={appointments}
        isLoading={isLoading}
        error={error}
        onRetry={loadAppointments}
        emptyTitle="No appointments found"
        getRowKey={(row) => row.id}
      />

      {meta && meta.totalPage > 1 && (
        <div className="flex flex-col items-center gap-2">
          <PaginationInfo
            currentPage={meta.page}
            totalPages={meta.totalPage}
            totalItems={meta.total}
            pageSize={meta.limit}
          />
          <Pagination
            currentPage={page}
            totalPages={meta.totalPage}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
