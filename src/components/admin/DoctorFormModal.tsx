"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { InlineLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { parseApiError } from "@/lib/api-error";
import { doctorService, specialtyService, userService } from "@/services";
import type { Doctor, Gender, SpecialtyRecord } from "@/types";

interface DoctorFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor?: Doctor | null;
  onSuccess: () => void;
}

const GENDERS: Gender[] = ["MALE", "FEMALE", "OTHER"];

const emptyForm = {
  name: "",
  email: "",
  password: "",
  registrationNumber: "",
  experience: 0,
  gender: "MALE" as Gender,
  appointmentFee: 0,
  qualification: "",
  designation: "",
  currentWorkingPlace: "",
  contactNumber: "",
  address: "",
  bio: "",
  isAvailable: true,
};

export function DoctorFormModal({
  open,
  onOpenChange,
  doctor,
  onSuccess,
}: DoctorFormModalProps) {
  const isEdit = Boolean(doctor);
  const [form, setForm] = useState(emptyForm);
  const [specialties, setSpecialties] = useState<SpecialtyRecord[]>([]);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    specialtyService.getSpecialties({ limit: 100 }).then((res) => {
      setSpecialties(res.data ?? []);
    });

    if (doctor) {
      setForm({
        name: doctor.name,
        email: doctor.email,
        password: "",
        registrationNumber: doctor.registrationNumber,
        experience: doctor.experience,
        gender: doctor.gender,
        appointmentFee: doctor.appointmentFee,
        qualification: doctor.qualification,
        designation: doctor.designation,
        currentWorkingPlace: doctor.currentWorkingPlace,
        contactNumber: doctor.contactNumber ?? "",
        address: doctor.address ?? "",
        bio: doctor.bio ?? "",
        isAvailable: doctor.isAvailable,
      });
      setSelectedSpecialties(doctor.specialties.map((s) => s.id));
    } else {
      setForm(emptyForm);
      setSelectedSpecialties([]);
    }
  }, [open, doctor]);

  const updateField = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSpecialty = (id: string, checked: boolean) => {
    setSelectedSpecialties((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (selectedSpecialties.length === 0) {
      toast.error("Select at least one specialty");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && doctor) {
        const response = await doctorService.updateDoctor(doctor.id, {
          name: form.name,
          experience: form.experience,
          gender: form.gender,
          appointmentFee: form.appointmentFee,
          qualification: form.qualification,
          designation: form.designation,
          currentWorkingPlace: form.currentWorkingPlace,
          contactNumber: form.contactNumber || undefined,
          address: form.address || undefined,
          bio: form.bio || undefined,
          isAvailable: form.isAvailable,
          specialties: selectedSpecialties,
        });
        toast.success(response.message ?? "Doctor updated");
      } else {
        if (!form.password) {
          toast.error("Password is required for new doctors");
          setIsSubmitting(false);
          return;
        }
        const response = await userService.createDoctor({
          password: form.password,
          specialties: selectedSpecialties,
          doctor: {
            name: form.name,
            email: form.email,
            registrationNumber: form.registrationNumber,
            experience: form.experience,
            gender: form.gender,
            appointmentFee: form.appointmentFee,
            qualification: form.qualification,
            designation: form.designation,
            currentWorkingPlace: form.currentWorkingPlace,
            contactNumber: form.contactNumber || undefined,
            address: form.address || undefined,
            bio: form.bio || undefined,
          },
        });
        toast.success(response.message ?? "Doctor created");
      }
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Doctor" : "Add Doctor"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update doctor profile and availability"
              : "Create a new doctor account with credentials"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                disabled={isEdit}
                required
              />
            </div>
            {!isEdit && (
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={form.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  required
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="registrationNumber">Registration No.</Label>
              <Input
                id="registrationNumber"
                value={form.registrationNumber}
                onChange={(e) =>
                  updateField("registrationNumber", e.target.value)
                }
                disabled={isEdit}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="designation">Designation</Label>
              <Input
                id="designation"
                value={form.designation}
                onChange={(e) => updateField("designation", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qualification">Qualification</Label>
              <Input
                id="qualification"
                value={form.qualification}
                onChange={(e) => updateField("qualification", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentWorkingPlace">Working Place</Label>
              <Input
                id="currentWorkingPlace"
                value={form.currentWorkingPlace}
                onChange={(e) =>
                  updateField("currentWorkingPlace", e.target.value)
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Gender</Label>
              <Select
                value={form.gender}
                onValueChange={(v) => updateField("gender", v as Gender)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GENDERS.map((gender) => (
                    <SelectItem key={gender} value={gender}>
                      {gender}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="experience">Experience (years)</Label>
              <Input
                id="experience"
                type="number"
                min={0}
                value={form.experience}
                onChange={(e) =>
                  updateField("experience", Number(e.target.value))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="appointmentFee">Appointment Fee</Label>
              <Input
                id="appointmentFee"
                type="number"
                min={0}
                value={form.appointmentFee}
                onChange={(e) =>
                  updateField("appointmentFee", Number(e.target.value))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactNumber">Contact Number</Label>
              <Input
                id="contactNumber"
                value={form.contactNumber}
                onChange={(e) => updateField("contactNumber", e.target.value)}
              />
            </div>
            {isEdit && (
              <div className="space-y-2">
                <Label>Availability</Label>
                <Select
                  value={form.isAvailable ? "available" : "unavailable"}
                  onValueChange={(v) =>
                    updateField("isAvailable", v === "available")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="unavailable">Unavailable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={form.bio}
              onChange={(e) => updateField("bio", e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Specialties</Label>
            <div className="grid gap-2 rounded-lg border p-3 sm:grid-cols-2">
              {specialties.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No specialties found. Create specialties first.
                </p>
              ) : (
                specialties.map((specialty) => (
                  <label
                    key={specialty.id}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300"
                      checked={selectedSpecialties.includes(specialty.id)}
                      onChange={(e) =>
                        toggleSpecialty(specialty.id, e.target.checked)
                      }
                    />
                    {specialty.title}
                  </label>
                ))
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <InlineLoader className="mr-2" />}
              {isEdit ? "Save Changes" : "Create Doctor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
