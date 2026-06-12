"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

import { Pagination, PaginationInfo } from "@/components/Layout";
import { DoctorCard } from "@/components/shared/DoctorCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { doctorService } from "@/services";
import type { Doctor, PaginationMeta } from "@/types";

const PAGE_SIZE = 9;

export function DoctorsList() {
  const searchParams = useSearchParams();
  const initialSpecialty = searchParams.get("specialty") ?? "";

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [availability, setAvailability] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("averageRating");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [specialtyOptions, setSpecialtyOptions] = useState<string[]>([]);

  const loadDoctors = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await doctorService.getDoctors({
        page,
        limit: PAGE_SIZE,
        searchTerm: appliedSearch || undefined,
        specialty: specialty || undefined,
        isAvailable:
          availability === "all" ? undefined : availability === "true",
        sortBy: sortBy as "appointmentFee" | "experience" | "averageRating" | "createdAt",
        sortOrder: "desc",
      });
      setDoctors(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load doctors");
    } finally {
      setIsLoading(false);
    }
  }, [page, appliedSearch, specialty, availability, sortBy]);

  const loadSpecialties = useCallback(async () => {
    try {
      const response = await doctorService.getDoctors({ limit: 100 });
      const titles = new Set<string>();
      (response.data ?? []).forEach((doctor) => {
        doctor.specialties.forEach((item) => titles.add(item.title));
      });
      setSpecialtyOptions(Array.from(titles).sort());
    } catch {
      // optional filter list
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  useEffect(() => {
    loadSpecialties();
  }, [loadSpecialties]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchTerm.trim());
  };

  const handleReset = () => {
    setSearchTerm("");
    setAppliedSearch("");
    setSpecialty("");
    setAvailability("all");
    setSortBy("averageRating");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-brand-800">Find a Doctor</h1>
        <p className="mt-2 text-muted-foreground">
          Browse specialists and book appointments online
        </p>
      </div>

      <div className="mb-8 rounded-xl border border-brand-100 bg-white p-4 shadow-sm">
        <form onSubmit={handleSearch} className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by name, qualification..."
              className="pl-9"
            />
          </div>
          <Select value={specialty || "all"} onValueChange={(v) => { setSpecialty(v === "all" ? "" : v); setPage(1); }}>
            <SelectTrigger className="w-full lg:w-[200px]">
              <SelectValue placeholder="Specialty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All specialties</SelectItem>
              {specialtyOptions.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={availability} onValueChange={(v) => { setAvailability(v); setPage(1); }}>
            <SelectTrigger className="w-full lg:w-[180px]">
              <SelectValue placeholder="Availability" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All doctors</SelectItem>
              <SelectItem value="true">Available only</SelectItem>
              <SelectItem value="false">Unavailable</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
            <SelectTrigger className="w-full lg:w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="averageRating">Top rated</SelectItem>
              <SelectItem value="experience">Most experienced</SelectItem>
              <SelectItem value="appointmentFee">Lowest fee</SelectItem>
              <SelectItem value="createdAt">Newest</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button type="submit">Search</Button>
            <Button type="button" variant="outline" onClick={handleReset}>
              Reset
            </Button>
          </div>
        </form>
      </div>

      {isLoading ? (
        <PageLoader text="Loading doctors..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDoctors} />
      ) : doctors.length === 0 ? (
        <EmptyState
          title="No doctors found"
          description="Try adjusting your search or filters"
          actionLabel="Reset filters"
          onAction={handleReset}
        />
      ) : (
        <>
          {meta && (
            <PaginationInfo
              currentPage={meta.page}
              totalPages={meta.totalPage}
              totalItems={meta.total}
              pageSize={meta.limit}
              className="mb-6"
            />
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
          {meta && meta.totalPage > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={meta.page}
                totalPages={meta.totalPage}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
