"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Star } from "lucide-react";

import { Pagination } from "@/components/Layout";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/Layout/Loader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { doctorService } from "@/services";
import type { Doctor, PaginationMeta, Review } from "@/types";

export function DoctorReviewsList() {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [summary, setSummary] = useState({ averageRating: 0, totalReviews: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const profileRes = await doctorService.getMyProfile();
      const doctorData = profileRes.data;
      if (!doctorData) throw new Error("Doctor not found");
      setDoctor(doctorData);

      const response = await doctorService.getDoctorReviews(doctorData.id, {
        page,
        limit: 8,
      });
      setReviews(response.data ?? []);
      if (response.meta) {
        setMeta(response.meta);
        setSummary({
          averageRating: response.meta.averageRating ?? doctorData.averageRating,
          totalReviews: response.meta.totalReviews ?? doctorData.totalReviews,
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
  }, [page]);

  if (isLoading) return <PageLoader text="Loading reviews..." />;
  if (error) return <ErrorState message={error} onRetry={loadReviews} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-brand-800">Patient Reviews</h2>
        <p className="text-muted-foreground">
          Feedback from your patients
        </p>
      </div>

      <Card className="border-brand-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-brand-800">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            {summary.averageRating.toFixed(1)} average rating
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            {summary.totalReviews} total review
            {summary.totalReviews !== 1 ? "s" : ""}
            {doctor && ` · ${doctor.designation}`}
          </p>
        </CardContent>
      </Card>

      {reviews.length === 0 ? (
        <EmptyState title="No reviews yet" description="Reviews appear after completed visits" />
      ) : (
        <>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="flex gap-3 rounded-lg border border-brand-100 bg-white p-4"
              >
                <Avatar>
                  <AvatarImage src={review.patient?.profilePhoto ?? undefined} />
                  <AvatarFallback className="bg-brand-50 text-brand-700">
                    {review.patient?.name?.[0] ?? "P"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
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
                  <p className="mt-2 text-xs text-muted-foreground">
                    {format(new Date(review.createdAt), "MMM d, yyyy")}
                  </p>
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
    </div>
  );
}
