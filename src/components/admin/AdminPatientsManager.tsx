"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ConfirmModal } from "@/components/Layout/ConfirmModal";
import { Pagination, PaginationInfo } from "@/components/Layout";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InlineLoader } from "@/components/Layout/Loader";
import { parseApiError } from "@/lib/api-error";
import { adminService, patientService } from "@/services";
import type { PaginationMeta, PatientListItem, PatientProfile } from "@/types";

const PAGE_SIZE = 10;

export function AdminPatientsManager() {
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PatientListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewTarget, setViewTarget] = useState<PatientProfile | null>(null);
  const [isViewLoading, setIsViewLoading] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);

  const loadPatients = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await patientService.getPatients({
        page,
        limit: PAGE_SIZE,
        searchTerm: appliedSearch || undefined,
      });
      setPatients(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load patients");
    } finally {
      setIsLoading(false);
    }
  }, [page, appliedSearch]);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await patientService.deletePatient(deleteTarget.id);
      toast.success(response.message ?? "Patient deleted");
      setDeleteTarget(null);
      loadPatients();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsDeleting(false);
    }
  };

  const viewPatient = async (patient: PatientListItem) => {
    setIsViewLoading(true);
    try {
      const response = await patientService.getPatientById(patient.id);
      setViewTarget(response.data ?? null);
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsViewLoading(false);
    }
  };

  const toggleUserStatus = async (patient: PatientListItem) => {
    const nextStatus = patient.user.status === "BLOCKED" ? "ACTIVE" : "BLOCKED";
    setStatusUpdatingId(patient.id);
    try {
      const response = await adminService.updateUserStatus(
        patient.user.id,
        nextStatus
      );
      toast.success(response.message ?? `User ${nextStatus.toLowerCase()}`);
      loadPatients();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-brand-800">Patients</h2>
        <p className="text-muted-foreground">
          View and manage registered patients
        </p>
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
            header: "Patient",
            cell: (row) => (
              <div>
                <p className="font-medium">{row.name}</p>
                <p className="text-xs text-muted-foreground">{row.email}</p>
              </div>
            ),
          },
          {
            key: "contact",
            header: "Contact",
            cell: (row) => row.contactNumber ?? "—",
          },
          {
            key: "appointments",
            header: "Appointments",
            cell: (row) => row._count?.appointments ?? 0,
          },
          {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.user.status} type="user" />,
          },
          {
            key: "joined",
            header: "Joined",
            cell: (row) => format(new Date(row.createdAt), "MMM d, yyyy"),
          },
          {
            key: "actions",
            header: "Actions",
            cell: (row) => (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => viewPatient(row)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleUserStatus(row)}
                  disabled={statusUpdatingId === row.id}
                >
                  {row.user.status === "BLOCKED" ? "Unblock" : "Block"}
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
        data={patients}
        isLoading={isLoading}
        error={error}
        onRetry={loadPatients}
        emptyTitle="No patients found"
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

      <Dialog
        open={Boolean(viewTarget) || isViewLoading}
        onOpenChange={(open) => !open && setViewTarget(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Patient Details</DialogTitle>
          </DialogHeader>
          {isViewLoading ? (
            <div className="flex justify-center py-8">
              <InlineLoader />
            </div>
          ) : viewTarget ? (
            <div className="space-y-3 text-sm">
              <p>
                <span className="font-medium">Name:</span> {viewTarget.name}
              </p>
              <p>
                <span className="font-medium">Email:</span> {viewTarget.email}
              </p>
              <p>
                <span className="font-medium">Contact:</span>{" "}
                {viewTarget.contactNumber ?? "—"}
              </p>
              <p>
                <span className="font-medium">Address:</span>{" "}
                {viewTarget.address ?? "—"}
              </p>
              <p>
                <span className="font-medium">Status:</span>{" "}
                <StatusBadge status={viewTarget.user.status} type="user" />
              </p>
              {viewTarget.healthData && (
                <>
                  <p>
                    <span className="font-medium">Gender:</span>{" "}
                    {viewTarget.healthData.gender}
                  </p>
                  <p>
                    <span className="font-medium">Blood Group:</span>{" "}
                    {viewTarget.healthData.bloodGroup}
                  </p>
                </>
              )}
              {viewTarget.stats && (
                <p>
                  <span className="font-medium">Appointments:</span>{" "}
                  {viewTarget.stats.appointments}
                </p>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete patient?"
        description={`This will remove ${deleteTarget?.name} and their account.`}
        confirmLabel="Delete"
        variant="destructive"
        loading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
