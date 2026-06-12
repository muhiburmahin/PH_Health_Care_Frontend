"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { Calendar, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ConfirmModal } from "@/components/Layout/ConfirmModal";
import { Pagination, PaginationInfo } from "@/components/Layout";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PageLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { parseApiError } from "@/lib/api-error";
import { toISOFromDatetimeLocal } from "@/lib/datetime";
import { scheduleService } from "@/services";
import type { DoctorSchedule, PaginationMeta } from "@/types";

const PAGE_SIZE = 10;

export function DoctorSchedulesManager() {
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [bookedFilter, setBookedFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DoctorSchedule | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadSchedules = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await scheduleService.getMySchedules({
        page,
        limit: PAGE_SIZE,
        isBooked:
          bookedFilter === "all"
            ? undefined
            : bookedFilter === "booked",
      });
      setSchedules(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load schedules");
    } finally {
      setIsLoading(false);
    }
  }, [page, bookedFilter]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!startTime || !endTime) {
      toast.error("Start and end time are required");
      return;
    }
    setIsCreating(true);
    try {
      const response = await scheduleService.createSchedules([
        {
          startTime: toISOFromDatetimeLocal(startTime),
          endTime: toISOFromDatetimeLocal(endTime),
        },
      ]);
      toast.success(response.message ?? "Schedule slot created");
      setStartTime("");
      setEndTime("");
      loadSchedules();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await scheduleService.deleteSchedule(
        deleteTarget.scheduleId
      );
      toast.success(response.message ?? "Schedule deleted");
      setDeleteTarget(null);
      loadSchedules();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-brand-800">My Schedules</h2>
        <p className="text-muted-foreground">
          Create time slots for patients to book
        </p>
      </div>

      <Card className="border-brand-100">
        <CardHeader>
          <CardTitle className="text-brand-800">Add new slot</CardTitle>
          <CardDescription>Slots must be in the future</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleCreate}
            className="grid gap-4 sm:grid-cols-3 sm:items-end"
          >
            <div className="space-y-2">
              <Label htmlFor="startTime">Start time</Label>
              <Input
                id="startTime"
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End time</Label>
              <Input
                id="endTime"
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={isCreating}>
              <Plus className="h-4 w-4" />
              {isCreating ? "Adding..." : "Add slot"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Select
          value={bookedFilter}
          onValueChange={(v) => {
            setBookedFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All slots</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="booked">Booked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <PageLoader text="Loading schedules..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadSchedules} />
      ) : schedules.length === 0 ? (
        <EmptyState
          title="No schedule slots"
          description="Create your first available slot above"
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
          <div className="space-y-3">
            {schedules.map((slot) => (
              <div
                key={slot.scheduleId}
                className="flex flex-col gap-3 rounded-lg border border-brand-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-brand-800">
                      {format(new Date(slot.startTime), "EEE, MMM d, yyyy")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(slot.startTime), "h:mm a")} –{" "}
                      {format(new Date(slot.endTime), "h:mm a")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                      slot.isBooked
                        ? "border-amber-200 bg-amber-50 text-amber-700"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {slot.isBooked ? "Booked" : "Available"}
                  </span>
                  {!slot.isBooked && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => setDeleteTarget(slot)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete schedule slot"
        description="This slot will be removed permanently."
        confirmLabel="Delete"
        variant="destructive"
        loading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
