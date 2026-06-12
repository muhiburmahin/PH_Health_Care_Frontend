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
import type { Appointment, PaginationMeta, PaymentStatus } from "@/types";

const PAGE_SIZE = 10;

export function AdminPaymentsList() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await appointmentService.getAllAppointments({
        page,
        limit: PAGE_SIZE,
        paymentStatus:
          paymentFilter === "all"
            ? undefined
            : (paymentFilter as PaymentStatus),
      });
      setAppointments(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load payment records");
    } finally {
      setIsLoading(false);
    }
  }, [page, paymentFilter]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">Payments</h2>
          <p className="text-muted-foreground">
            Appointment payment history across the platform
          </p>
        </div>
        <Select
          value={paymentFilter}
          onValueChange={(v) => {
            setPaymentFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Payment status" />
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

      <DataTable
        columns={[
          {
            key: "patient",
            header: "Patient",
            cell: (row) => row.patient.name,
          },
          {
            key: "doctor",
            header: "Doctor",
            cell: (row) => row.doctor.name,
          },
          {
            key: "amount",
            header: "Amount",
            cell: (row) =>
              `৳${row.payment?.amount ?? row.doctor.appointmentFee ?? 0}`,
          },
          {
            key: "status",
            header: "Status",
            cell: (row) => (
              <StatusBadge status={row.paymentStatus} type="payment" />
            ),
          },
          {
            key: "transaction",
            header: "Transaction",
            cell: (row) => row.payment?.transactionId ?? "—",
          },
          {
            key: "paidAt",
            header: "Paid At",
            cell: (row) =>
              row.payment?.paidAt
                ? format(new Date(row.payment.paidAt), "MMM d, yyyy h:mm a")
                : "—",
          },
        ]}
        data={appointments}
        isLoading={isLoading}
        error={error}
        onRetry={loadPayments}
        emptyTitle="No payment records found"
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
