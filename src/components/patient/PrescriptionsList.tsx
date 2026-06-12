"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Pill } from "lucide-react";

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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { prescriptionService } from "@/services";
import type { Prescription } from "@/types";

export function PrescriptionsList() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [selected, setSelected] = useState<Prescription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPrescriptions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await prescriptionService.getMyPrescriptions();
      setPrescriptions(response.data ?? []);
    } catch {
      setError("Failed to load prescriptions");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, []);

  if (isLoading) return <PageLoader text="Loading prescriptions..." />;
  if (error) return <ErrorState message={error} onRetry={loadPrescriptions} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-brand-800">My Prescriptions</h2>
        <p className="text-muted-foreground">
          View medicines and instructions from your doctors
        </p>
      </div>

      {prescriptions.length === 0 ? (
        <EmptyState
          title="No prescriptions yet"
          description="Prescriptions appear here after completed appointments"
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {prescriptions.map((prescription) => (
            <Card key={prescription.id} className="border-brand-100">
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle className="text-lg text-brand-800">
                    Dr. {prescription.doctor.name}
                  </CardTitle>
                  <CardDescription>
                    {prescription.doctor.designation}
                  </CardDescription>
                </div>
                <StatusBadge status={prescription.status} type="prescription" />
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {format(
                    new Date(prescription.appointment.schedule.startTime),
                    "MMM d, yyyy"
                  )}
                </p>
                {prescription.diagnosis && (
                  <p className="text-sm">
                    <span className="font-medium">Diagnosis:</span>{" "}
                    {prescription.diagnosis}
                  </p>
                )}
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {prescription.instructions}
                </p>
                <p className="flex items-center gap-1 text-sm text-brand-600">
                  <Pill className="h-4 w-4" />
                  {prescription.medicines.length} medicine
                  {prescription.medicines.length !== 1 ? "s" : ""}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelected(prescription)}
                >
                  View details
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Prescription details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div>
                <p className="font-medium text-brand-800">
                  Dr. {selected.doctor.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {selected.doctor.qualification}
                </p>
              </div>
              {selected.diagnosis && (
                <p className="text-sm">
                  <span className="font-medium">Diagnosis:</span>{" "}
                  {selected.diagnosis}
                </p>
              )}
              <p className="text-sm">
                <span className="font-medium">Instructions:</span>{" "}
                {selected.instructions}
              </p>
              {selected.followUpDate && (
                <p className="text-sm">
                  <span className="font-medium">Follow-up:</span>{" "}
                  {format(new Date(selected.followUpDate), "MMM d, yyyy")}
                </p>
              )}
              <div className="space-y-2">
                <p className="font-medium text-brand-800">Medicines</p>
                {selected.medicines.map((medicine, index) => (
                  <div
                    key={`${medicine.name}-${index}`}
                    className="rounded-lg border border-brand-100 p-3 text-sm"
                  >
                    <p className="font-medium">{medicine.name}</p>
                    <p className="text-muted-foreground">
                      {medicine.dosage} · {medicine.frequency} ·{" "}
                      {medicine.duration}
                    </p>
                    {medicine.notes && (
                      <p className="mt-1 text-muted-foreground">{medicine.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
