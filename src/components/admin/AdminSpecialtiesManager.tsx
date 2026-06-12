"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ConfirmModal } from "@/components/Layout/ConfirmModal";
import { Pagination, PaginationInfo } from "@/components/Layout";
import { DataTable } from "@/components/shared/DataTable";
import { InlineLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { parseApiError } from "@/lib/api-error";
import { specialtyService } from "@/services";
import type { PaginationMeta, SpecialtyRecord } from "@/types";

const PAGE_SIZE = 10;

const emptyForm = { title: "", description: "", icon: "" };

export function AdminSpecialtiesManager() {
  const [specialties, setSpecialties] = useState<SpecialtyRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<SpecialtyRecord | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SpecialtyRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadSpecialties = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await specialtyService.getSpecialties({
        page,
        limit: PAGE_SIZE,
        searchTerm: appliedSearch || undefined,
      });
      setSpecialties(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load specialties");
    } finally {
      setIsLoading(false);
    }
  }, [page, appliedSearch]);

  useEffect(() => {
    loadSpecialties();
  }, [loadSpecialties]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (specialty: SpecialtyRecord) => {
    setEditTarget(specialty);
    setForm({
      title: specialty.title,
      description: specialty.description ?? "",
      icon: specialty.icon ?? "",
    });
    setFormOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      if (editTarget) {
        const response = await specialtyService.updateSpecialty(editTarget.id, {
          title: form.title,
          description: form.description || undefined,
          icon: form.icon || null,
        });
        toast.success(response.message ?? "Specialty updated");
      } else {
        const response = await specialtyService.createSpecialty({
          title: form.title,
          description: form.description || undefined,
          icon: form.icon || undefined,
        });
        toast.success(response.message ?? "Specialty created");
      }
      setFormOpen(false);
      loadSpecialties();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await specialtyService.deleteSpecialty(deleteTarget.id);
      toast.success(response.message ?? "Specialty deleted");
      setDeleteTarget(null);
      loadSpecialties();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">Specialties</h2>
          <p className="text-muted-foreground">
            Manage medical specialties for doctors
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Specialty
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
          placeholder="Search specialties..."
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
            key: "title",
            header: "Title",
            cell: (row) => <span className="font-medium">{row.title}</span>,
          },
          {
            key: "description",
            header: "Description",
            cell: (row) => row.description ?? "—",
          },
          {
            key: "doctors",
            header: "Doctors",
            cell: (row) => row.doctorCount ?? 0,
          },
          {
            key: "actions",
            header: "Actions",
            cell: (row) => (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(row)}
                >
                  <Pencil className="h-4 w-4" />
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
        data={specialties}
        isLoading={isLoading}
        error={error}
        onRetry={loadSpecialties}
        emptyTitle="No specialties found"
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

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Specialty" : "Add Specialty"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="icon">Icon URL</Label>
              <Input
                id="icon"
                type="url"
                value={form.icon}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, icon: e.target.value }))
                }
                placeholder="https://..."
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <InlineLoader className="mr-2" />}
                {editTarget ? "Save" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete specialty?"
        description={`Remove "${deleteTarget?.title}" from the platform.`}
        confirmLabel="Delete"
        variant="destructive"
        loading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
