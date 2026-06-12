"use client";

import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { ExternalLink, FileText, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { ConfirmModal } from "@/components/Layout/ConfirmModal";
import { Pagination, PaginationInfo } from "@/components/Layout";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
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
import { patientService, uploadService } from "@/services";
import type { MedicalReport, PaginationMeta, ReportType } from "@/types";

const REPORT_TYPES: ReportType[] = [
  "LAB",
  "SCAN",
  "XRAY",
  "MRI",
  "ULTRASOUND",
  "OTHER",
];

const PAGE_SIZE = 8;

export function MedicalReportsManager() {
  const [reports, setReports] = useState<MedicalReport[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MedicalReport | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [reportName, setReportName] = useState("");
  const [reportType, setReportType] = useState<ReportType>("LAB");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const loadReports = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await patientService.getMedicalReports({
        page,
        limit: PAGE_SIZE,
      });
      setReports(response.data ?? []);
      setMeta(response.meta ?? null);
    } catch {
      setError("Failed to load medical reports");
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file || !reportName.trim()) {
      toast.error("Please provide a report name and file");
      return;
    }

    setIsUploading(true);
    try {
      const uploadRes = await uploadService.uploadDocument(file);
      const url = uploadRes.data?.url;
      if (!url) throw new Error("Upload failed");

      const response = await patientService.addMedicalReport({
        reportName: reportName.trim(),
        reportLink: url,
        reportType,
        description: description.trim() || undefined,
      });

      toast.success(response.message ?? "Report uploaded");
      setReportName("");
      setDescription("");
      setFile(null);
      loadReports();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await patientService.deleteMedicalReport(deleteTarget.id);
      toast.success(response.message ?? "Report deleted");
      setDeleteTarget(null);
      loadReports();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-brand-800">Medical Reports</h2>
        <p className="text-muted-foreground">
          Upload and manage your lab results and medical documents
        </p>
      </div>

      <Card className="border-brand-100">
        <CardHeader>
          <CardTitle className="text-brand-800">Upload new report</CardTitle>
          <CardDescription>PDF or image files supported</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="reportName">Report name</Label>
              <Input
                id="reportName"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                placeholder="e.g. Blood test - Jan 2026"
              />
            </div>
            <div className="space-y-2">
              <Label>Report type</Label>
              <Select
                value={reportType}
                onValueChange={(v) => setReportType(v as ReportType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REPORT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Additional notes"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="file">File</Label>
              <Input
                id="file"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={isUploading}>
                <Upload className="h-4 w-4" />
                {isUploading ? "Uploading..." : "Upload report"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {isLoading ? (
        <PageLoader text="Loading reports..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadReports} />
      ) : reports.length === 0 ? (
        <EmptyState
          title="No medical reports"
          description="Upload your first report using the form above"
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
          <div className="grid gap-4 sm:grid-cols-2">
            {reports.map((report) => (
              <Card key={report.id} className="border-brand-100">
                <CardContent className="flex items-start justify-between gap-4 p-5">
                  <div className="flex gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-brand-800">
                        {report.reportName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {report.reportType} ·{" "}
                        {format(new Date(report.uploadedAt), "MMM d, yyyy")}
                      </p>
                      {report.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {report.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button asChild size="icon" variant="ghost">
                      <a
                        href={report.reportLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => setDeleteTarget(report)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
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
        title="Delete report"
        description={`Delete "${deleteTarget?.reportName}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
        loading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
