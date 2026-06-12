"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { parseApiError } from "@/lib/api-error";
import { toISOFromDatetimeLocal } from "@/lib/datetime";
import { prescriptionService } from "@/services";
import type { Appointment, Prescription } from "@/types";

const medicineSchema = z.object({
  name: z.string().min(1, "Required"),
  dosage: z.string().min(1, "Required"),
  frequency: z.string().min(1, "Required"),
  duration: z.string().min(1, "Required"),
  notes: z.string().optional(),
});

const prescriptionSchema = z.object({
  instructions: z.string().min(3, "Instructions required"),
  diagnosis: z.string().optional(),
  followUpDate: z.string().optional(),
  medicines: z.array(medicineSchema).min(1, "Add at least one medicine"),
});

type PrescriptionFormValues = z.infer<typeof prescriptionSchema>;

interface PrescriptionFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Appointment;
  existing?: Prescription | null;
  onSuccess?: () => void;
}

export function PrescriptionFormModal({
  open,
  onOpenChange,
  appointment,
  existing,
  onSuccess,
}: PrescriptionFormModalProps) {
  const isEdit = Boolean(existing);

  const form = useForm<PrescriptionFormValues>({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: {
      instructions: "",
      diagnosis: "",
      followUpDate: "",
      medicines: [{ name: "", dosage: "", frequency: "", duration: "", notes: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "medicines",
  });

  useEffect(() => {
    if (open && existing) {
      form.reset({
        instructions: existing.instructions,
        diagnosis: existing.diagnosis ?? "",
        followUpDate: existing.followUpDate
          ? existing.followUpDate.slice(0, 16)
          : "",
        medicines: existing.medicines.length
          ? existing.medicines
          : [{ name: "", dosage: "", frequency: "", duration: "", notes: "" }],
      });
    } else if (open) {
      form.reset({
        instructions: "",
        diagnosis: "",
        followUpDate: "",
        medicines: [{ name: "", dosage: "", frequency: "", duration: "", notes: "" }],
      });
    }
  }, [open, existing, form]);

  const onSubmit = async (values: PrescriptionFormValues) => {
    try {
      const followUpDate = values.followUpDate
        ? toISOFromDatetimeLocal(values.followUpDate)
        : undefined;

      if (isEdit && existing) {
        const response = await prescriptionService.updatePrescription(
          existing.id,
          {
            instructions: values.instructions,
            diagnosis: values.diagnosis || undefined,
            followUpDate: followUpDate ?? null,
            medicines: values.medicines,
          }
        );
        toast.success(response.message ?? "Prescription updated");
      } else {
        const response = await prescriptionService.createPrescription({
          appointmentId: appointment.id,
          instructions: values.instructions,
          diagnosis: values.diagnosis || undefined,
          followUpDate,
          medicines: values.medicines,
        });
        toast.success(response.message ?? "Prescription created");
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(parseApiError(error).message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit prescription" : "Create prescription"}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Patient: {appointment.patient.name}
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="diagnosis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Diagnosis</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g. Common cold" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="instructions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instructions</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="General care instructions" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="followUpDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Follow-up date (optional)</FormLabel>
                  <FormControl>
                    <Input type="datetime-local" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <FormLabel>Medicines</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    append({
                      name: "",
                      dosage: "",
                      frequency: "",
                      duration: "",
                      notes: "",
                    })
                  }
                >
                  <Plus className="h-4 w-4" />
                  Add medicine
                </Button>
              </div>
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid gap-3 rounded-lg border border-brand-100 p-3 sm:grid-cols-2"
                >
                  <FormField
                    control={form.control}
                    name={`medicines.${index}.name`}
                    render={({ field: f }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input {...f} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`medicines.${index}.dosage`}
                    render={({ field: f }) => (
                      <FormItem>
                        <FormLabel>Dosage</FormLabel>
                        <FormControl>
                          <Input {...f} placeholder="500mg" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`medicines.${index}.frequency`}
                    render={({ field: f }) => (
                      <FormItem>
                        <FormLabel>Frequency</FormLabel>
                        <FormControl>
                          <Input {...f} placeholder="Twice daily" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`medicines.${index}.duration`}
                    render={({ field: f }) => (
                      <FormItem>
                        <FormLabel>Duration</FormLabel>
                        <FormControl>
                          <Input {...f} placeholder="7 days" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {fields.length > 1 && (
                    <div className="sm:col-span-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {isEdit ? "Update prescription" : "Create prescription"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
