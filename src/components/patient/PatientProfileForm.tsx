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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { applyApiErrorsToForm } from "@/lib/form-error";
import { patientService, uploadService } from "@/services";
import type {
  BloodGroup,
  Gender,
  HealthDataPayload,
  PatientProfile,
} from "@/types";

const profileSchema = z.object({
  name: z.string().min(2).max(100),
  contactNumber: z.string().min(11).max(20).optional().or(z.literal("")),
  address: z.string().max(500).optional(),
});

const healthSchema = z.object({
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  bloodGroup: z.enum([
    "A_POSITIVE",
    "A_NEGATIVE",
    "B_POSITIVE",
    "B_NEGATIVE",
    "AB_POSITIVE",
    "AB_NEGATIVE",
    "O_POSITIVE",
    "O_NEGATIVE",
  ]),
  height: z.number().positive(),
  weight: z.number().positive(),
  emergencyContact: z.string().min(11).max(20).optional().or(z.literal("")),
  allergyDetails: z.string().optional(),
  dietaryPreferences: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type HealthFormValues = z.infer<typeof healthSchema>;

const BLOOD_GROUPS: BloodGroup[] = [
  "A_POSITIVE",
  "A_NEGATIVE",
  "B_POSITIVE",
  "B_NEGATIVE",
  "AB_POSITIVE",
  "AB_NEGATIVE",
  "O_POSITIVE",
  "O_NEGATIVE",
];

export function PatientProfileForm() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingHealth, setIsSavingHealth] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", contactNumber: "", address: "" },
  });

  const healthForm = useForm<HealthFormValues>({
    resolver: zodResolver(healthSchema),
    defaultValues: {
      gender: "MALE",
      dateOfBirth: "",
      bloodGroup: "O_POSITIVE",
      height: 170,
      weight: 70,
      emergencyContact: "",
      allergyDetails: "",
      dietaryPreferences: "",
    },
  });

  const loadProfile = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await patientService.getMyProfile();
      const data = response.data;
      if (!data) return;
      setProfile(data);
      profileForm.reset({
        name: data.name,
        contactNumber: data.contactNumber ?? "",
        address: data.address ?? "",
      });
      if (data.healthData) {
        const hd = data.healthData;
        healthForm.reset({
          gender: hd.gender,
          dateOfBirth: hd.dateOfBirth.split("T")[0],
          bloodGroup: hd.bloodGroup,
          height: hd.height,
          weight: hd.weight,
          emergencyContact: hd.emergencyContact ?? "",
          allergyDetails: hd.allergyDetails ?? "",
          dietaryPreferences: hd.dietaryPreferences ?? "",
        });
      }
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

  const onProfileSubmit = async (values: ProfileFormValues) => {
    setIsSavingProfile(true);
    try {
      const response = await patientService.updateProfile({
        name: values.name,
        contactNumber: values.contactNumber || undefined,
        address: values.address || undefined,
      });
      toast.success(response.message ?? "Profile updated");
      if (response.data) setProfile(response.data);
    } catch (err) {
      toast.error(applyApiErrorsToForm(err, profileForm.setError));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const onHealthSubmit = async (values: HealthFormValues) => {
    setIsSavingHealth(true);
    const payload: HealthDataPayload = {
      gender: values.gender as Gender,
      dateOfBirth: new Date(values.dateOfBirth).toISOString(),
      bloodGroup: values.bloodGroup as BloodGroup,
      height: values.height,
      weight: values.weight,
      emergencyContact: values.emergencyContact || undefined,
      allergyDetails: values.allergyDetails || undefined,
      dietaryPreferences: values.dietaryPreferences || undefined,
      hasAllergies: Boolean(values.allergyDetails),
    };

    try {
      const response = profile?.healthData
        ? await patientService.updateHealthData(payload)
        : await patientService.createHealthData(payload);
      toast.success(response.message ?? "Health data saved");
      if (response.data) setProfile(response.data);
    } catch (err) {
      toast.error(applyApiErrorsToForm(err, healthForm.setError));
    } finally {
      setIsSavingHealth(false);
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
      const response = await patientService.updateProfile({ profilePhoto: url });
      toast.success("Profile photo updated");
      if (response.data) setProfile(response.data);
    } catch (err) {
      toast.error(applyApiErrorsToForm(err, profileForm.setError));
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  if (isLoading) return <PageLoader text="Loading profile..." />;
  if (error || !profile) {
    return <ErrorState message={error ?? "Profile not found"} onRetry={loadProfile} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-brand-800">My Profile</h2>
        <p className="text-muted-foreground">{profile.email}</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="health">Health data</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <Card className="border-brand-100">
            <CardHeader>
              <CardTitle className="text-brand-800">Personal information</CardTitle>
              <CardDescription>Update your contact details</CardDescription>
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
              <Form {...profileForm}>
                <form
                  onSubmit={profileForm.handleSubmit(onProfileSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={profileForm.control}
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
                    control={profileForm.control}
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
                    control={profileForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isSavingProfile}>
                    {isSavingProfile ? "Saving..." : "Save profile"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="mt-6">
          <Card className="border-brand-100">
            <CardHeader>
              <CardTitle className="text-brand-800">Health information</CardTitle>
              <CardDescription>
                {profile.healthData
                  ? "Update your health questionnaire"
                  : "Complete your health profile"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...healthForm}>
                <form
                  onSubmit={healthForm.handleSubmit(onHealthSubmit)}
                  className="grid gap-4 sm:grid-cols-2"
                >
                  <FormField
                    control={healthForm.control}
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
                    control={healthForm.control}
                    name="dateOfBirth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of birth</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={healthForm.control}
                    name="bloodGroup"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Blood group</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {BLOOD_GROUPS.map((group) => (
                              <SelectItem key={group} value={group}>
                                {group.replace("_", " ")}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={healthForm.control}
                    name="emergencyContact"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency contact</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={healthForm.control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Height (cm)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            value={field.value}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={healthForm.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight (kg)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            value={field.value}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={healthForm.control}
                    name="allergyDetails"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>Allergies</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="List any allergies" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={healthForm.control}
                    name="dietaryPreferences"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>Dietary preferences</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="sm:col-span-2">
                    <Button type="submit" disabled={isSavingHealth}>
                      {isSavingHealth ? "Saving..." : "Save health data"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}