"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { applyApiErrorsToForm } from "@/lib/form-error";
import { doctorService, uploadService } from "@/services";
import type { Doctor, Gender } from "@/types";

const profileSchema = z.object({
  name: z.string().min(2).max(100),
  contactNumber: z.string().min(11).max(20).optional().or(z.literal("")),
  address: z.string().max(500).optional(),
  bio: z.string().max(1000).optional(),
  designation: z.string().min(2).max(100).optional(),
  qualification: z.string().min(2).max(255).optional(),
  currentWorkingPlace: z.string().min(2).max(255).optional(),
  experience: z.number().int().nonnegative().optional(),
  appointmentFee: z.number().nonnegative().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function DoctorProfileForm() {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isTogglingAvailability, setIsTogglingAvailability] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      contactNumber: "",
      address: "",
      bio: "",
      designation: "",
      qualification: "",
      currentWorkingPlace: "",
      experience: 0,
      appointmentFee: 0,
      gender: "MALE",
    },
  });

  const loadProfile = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await doctorService.getMyProfile();
      const data = response.data;
      if (!data) return;
      setDoctor(data);
      form.reset({
        name: data.name,
        contactNumber: data.contactNumber ?? "",
        address: data.address ?? "",
        bio: data.bio ?? "",
        designation: data.designation,
        qualification: data.qualification,
        currentWorkingPlace: data.currentWorkingPlace,
        experience: data.experience,
        appointmentFee: data.appointmentFee,
        gender: data.gender,
      });
    } catch {
      setError("Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (values: ProfileFormValues) => {
    setIsSaving(true);
    try {
      const response = await doctorService.updateMyProfile({
        name: values.name,
        contactNumber: values.contactNumber || undefined,
        address: values.address || undefined,
        bio: values.bio || undefined,
        designation: values.designation,
        qualification: values.qualification,
        currentWorkingPlace: values.currentWorkingPlace,
        experience: values.experience,
        appointmentFee: values.appointmentFee,
        gender: values.gender as Gender,
      });
      toast.success(response.message ?? "Profile updated");
      if (response.data) setDoctor(response.data);
    } catch (err) {
      toast.error(applyApiErrorsToForm(err, form.setError));
    } finally {
      setIsSaving(false);
    }
  };

  const toggleAvailability = async () => {
    if (!doctor) return;
    setIsTogglingAvailability(true);
    try {
      const response = await doctorService.updateAvailability(!doctor.isAvailable);
      toast.success(
        response.message ??
          `You are now ${!doctor.isAvailable ? "available" : "unavailable"}`
      );
      if (response.data) setDoctor(response.data);
    } catch (err) {
      toast.error(applyApiErrorsToForm(err, form.setError));
    } finally {
      setIsTogglingAvailability(false);
    }
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      const uploadRes = await uploadService.uploadImage(file, "profiles");
      const url = uploadRes.data?.url;
      if (!url) throw new Error("Upload failed");
      const response = await doctorService.updateMyProfile({ profilePhoto: url });
      toast.success("Profile photo updated");
      if (response.data) setDoctor(response.data);
    } catch (err) {
      toast.error(applyApiErrorsToForm(err, form.setError));
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  if (isLoading) return <PageLoader text="Loading profile..." />;
  if (error || !doctor) {
    return <ErrorState message={error ?? "Profile not found"} onRetry={loadProfile} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">Doctor Profile</h2>
          <p className="text-muted-foreground">{doctor.email}</p>
        </div>
        <Button
          variant={doctor.isAvailable ? "outline" : "default"}
          disabled={isTogglingAvailability}
          onClick={toggleAvailability}
        >
          {isTogglingAvailability
            ? "Updating..."
            : doctor.isAvailable
              ? "Mark unavailable"
              : "Mark available"}
        </Button>
      </div>

      <Card className="border-brand-100">
        <CardHeader>
          <CardTitle className="text-brand-800">Professional details</CardTitle>
          <CardDescription>
            Specialties: {doctor.specialties.map((s) => s.title).join(", ") || "—"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Profile photo</Label>
            <Input
              type="file"
              accept="image/*"
              disabled={isUploadingPhoto}
              onChange={handlePhotoUpload}
            />
          </div>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid gap-4 sm:grid-cols-2"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="designation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Designation</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="qualification"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Qualification</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currentWorkingPlace"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Working place</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contactNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact number</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="MALE">Male</SelectItem>
                        <SelectItem value="FEMALE">Female</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="experience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Experience (years)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="appointmentFee"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Appointment fee (৳)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="sm:col-span-2">
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save profile"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
