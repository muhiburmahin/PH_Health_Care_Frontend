"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { Star } from "lucide-react";
import { toast } from "sonner";

import { Pagination, PaginationInfo } from "@/components/Layout";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { parseApiError } from "@/lib/api-error";
import { reviewService } from "@/services";
import type { PaginationMeta, Review } from "@/types";

const PAGE_SIZE = 10;

export function AdminReviewsManager() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [visibilityFilter, setVisibilityFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await reviewService.getAllReviews({
        page,
        limit: PAGE_SIZE,
        isVisible:
          visibilityFilter === "all"
            ? undefined
            : visibilityFilter === "visible",
      });
      setReviews(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load reviews");
    } finally {
      setIsLoading(false);
    }
  }, [page, visibilityFilter]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const toggleVisibility = async (review: Review) => {
    setUpdatingId(review.id);
    try {
      const response = await reviewService.updateReviewVisibility(
        review.id,
        !review.isVisible
      );
      toast.success(
        response.message ??
          (review.isVisible ? "Review hidden" : "Review published")
      );
      loadReviews();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">Reviews</h2>
          <p className="text-muted-foreground">
            Moderate patient reviews and visibility
          </p>
        </div>
        <Select
          value={visibilityFilter}
          onValueChange={(v) => {
            setVisibilityFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Visibility" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All reviews</SelectItem>
            <SelectItem value="visible">Visible only</SelectItem>
            <SelectItem value="hidden">Hidden only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={[
          {
            key: "patient",
            header: "Patient",
            cell: (row) => row.patient?.name ?? "—",
          },
          {
            key: "doctor",
            header: "Doctor",
            cell: (row) => row.doctor?.name ?? "—",
          },
          {
            key: "rating",
            header: "Rating",
            cell: (row) => (
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {row.rating}
              </div>
            ),
          },
          {
            key: "comment",
            header: "Comment",
            cell: (row) => (
              <p className="max-w-xs truncate">{row.comment ?? "—"}</p>
            ),
          },
          {
            key: "visibility",
            header: "Visibility",
            cell: (row) => (
              <StatusBadge
                status={row.isVisible ? "ACTIVE" : "BLOCKED"}
                type="user"
              />
            ),
          },
          {
            key: "date",
            header: "Date",
            cell: (row) => format(new Date(row.createdAt), "MMM d, yyyy"),
          },
          {
            key: "actions",
            header: "Actions",
            cell: (row) => (
              <Button
                size="sm"
                variant="outline"
                onClick={() => toggleVisibility(row)}
                disabled={updatingId === row.id}
              >
                {row.isVisible ? "Hide" : "Show"}
              </Button>
            ),
          },
        ]}
        data={reviews}
        isLoading={isLoading}
        error={error}
        onRetry={loadReviews}
        emptyTitle="No reviews found"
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
