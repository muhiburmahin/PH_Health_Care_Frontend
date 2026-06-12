"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Star } from "lucide-react";

import { Pagination } from "@/components/Layout";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { InlineLoader } from "@/components/Layout/Loader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { doctorService } from "@/services";
import type { PaginationMeta, Review } from "@/types";

interface DoctorReviewsSectionProps {
  doctorId: string;
}

export function DoctorReviewsSection({ doctorId }: DoctorReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [summary, setSummary] = useState({ averageRating: 0, totalReviews: 0 });
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await doctorService.getDoctorReviews(doctorId, {
        page,
        limit: 5,
      });
      setReviews(response.data ?? []);
      if (response.meta) {
        setMeta(response.meta);
        setSummary({
          averageRating: response.meta.averageRating ?? 0,
          totalReviews: response.meta.totalReviews ?? 0,
        });
      }
    } catch {
      setError("Failed to load reviews");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId, page]);

  return (
    <Card className="border-brand-100">
      <CardHeader>
        <CardTitle className="text-brand-800">Patient Reviews</CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span>
            {summary.averageRating.toFixed(1)} average · {summary.totalReviews}{" "}
            reviews
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <InlineLoader />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadReviews} />
        ) : reviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Be the first to review after your appointment"
          />
        ) : (
          <>
            {reviews.map((review) => (
              <div
                key={review.id}
                className="flex gap-3 border-b border-brand-100 pb-4 last:border-0 last:pb-0"
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage
                    src={review.patient?.profilePhoto ?? undefined}
                    alt={review.patient?.name}
                  />
                  <AvatarFallback className="bg-brand-50 text-brand-700 text-xs">
                    {review.patient?.name?.[0] ?? "P"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-brand-800">
                      {review.patient?.name ?? "Patient"}
                    </p>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {review.rating}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {format(new Date(review.createdAt), "MMM d, yyyy")}
                  </p>
                </div>
              </div>
            ))}
            {meta && meta.totalPage > 1 && (
              <Pagination
                currentPage={meta.page}
                totalPages={meta.totalPage}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
