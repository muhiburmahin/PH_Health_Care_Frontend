"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { DoctorFormModal } from "@/components/admin/DoctorFormModal";
import { ConfirmModal } from "@/components/Layout/ConfirmModal";
import { Pagination, PaginationInfo } from "@/components/Layout";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseApiError } from "@/lib/api-error";
import { adminService, doctorService } from "@/services";
import type { Doctor, PaginationMeta } from "@/types";

const PAGE_SIZE = 10;

export function AdminDoctorsManager() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Doctor | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Doctor | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);

  const loadDoctors = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await doctorService.getDoctors({
        page,
        limit: PAGE_SIZE,
        searchTerm: appliedSearch || undefined,
      });
      setDoctors(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load doctors");
    } finally {
      setIsLoading(false);
    }
  }, [page, appliedSearch]);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await doctorService.deleteDoctor(deleteTarget.id);
      toast.success(response.message ?? "Doctor deleted");
      setDeleteTarget(null);
      loadDoctors();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleUserStatus = async (doctor: Doctor) => {
    const userId = doctor.user?.id;
    if (!userId) return;

    const nextStatus = doctor.user?.status === "BLOCKED" ? "ACTIVE" : "BLOCKED";
    setStatusUpdatingId(doctor.id);
    try {
      const response = await adminService.updateUserStatus(userId, nextStatus);
      toast.success(response.message ?? `User ${nextStatus.toLowerCase()}`);
      loadDoctors();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">Doctors</h2>
          <p className="text-muted-foreground">
            Create, update, and manage doctor accounts
          </p>
        </div>
        <Button
          onClick={() => {
            setEditTarget(null);
            setFormOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Doctor
        </Button>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setAppliedSearch(search);
          setPage(1);
        }}
      >
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      <DataTable
        columns={[
          {
            key: "name",
            header: "Doctor",
            cell: (row) => (
              <div>
                <p className="font-medium">{row.name}</p>
                <p className="text-xs text-muted-foreground">{row.email}</p>
              </div>
            ),
          },
          {
            key: "specialties",
            header: "Specialties",
            cell: (row) => row.specialties.map((s) => s.title).join(", ") || "—",
          },
          {
            key: "fee",
            header: "Fee",
            cell: (row) => `৳${row.appointmentFee}`,
          },
          {
            key: "status",
            header: "Status",
            cell: (row) => (
              <div className="flex flex-col gap-1">
                <StatusBadge
                  status={row.isAvailable ? "ACTIVE" : "BLOCKED"}
                  type="user"
                />
                {row.user?.status && (
                  <StatusBadge status={row.user.status} type="user" />
                )}
              </div>
            ),
          },
          {
            key: "actions",
            header: "Actions",
            cell: (row) => (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditTarget(row);
                    setFormOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleUserStatus(row)}
                  disabled={statusUpdatingId === row.id}
                >
                  {row.user?.status === "BLOCKED" ? "Unblock" : "Block"}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setDeleteTarget(row)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
        data={doctors}
        isLoading={isLoading}
        error={error}
        onRetry={loadDoctors}
        emptyTitle="No doctors found"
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

      <DoctorFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        doctor={editTarget}
        onSuccess={loadDoctors}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete doctor?"
        description={`This will remove ${deleteTarget?.name} and their account.`}
        confirmLabel="Delete"
        variant="destructive"
        loading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
