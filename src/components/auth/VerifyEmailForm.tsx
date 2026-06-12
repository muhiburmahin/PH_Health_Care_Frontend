"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { getDashboardHome } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { applyApiErrorsToForm } from "@/lib/form-error";
import {
  verifyEmailSchema,
  type VerifyEmailFormValues,
} from "@/lib/validations/auth";
import { verifyEmail } from "@/store/slices/authSlice";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface VerifyEmailFormProps {
  email: string;
  onSkip?: () => void;
}

export function VerifyEmailForm({ email, onSkip }: VerifyEmailFormProps) {
  const router = useRouter();
  const { sendVerifyEmail, user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { otp: "" },
  });

  const onSubmit = async (values: VerifyEmailFormValues) => {
    setIsSubmitting(true);
    try {
      const result = await sendVerifyEmail({ email, otp: values.otp });
      if (verifyEmail.fulfilled.match(result)) {
        toast.success("Email verified successfully");
        const role = result.payload.role ?? user?.role ?? "PATIENT";
        router.push(getDashboardHome(role));
      } else {
        toast.error((result.payload as string) ?? "Verification failed");
      }
    } catch (error) {
      const message = applyApiErrorsToForm(error, form.setError);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-brand-100 shadow-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl text-brand-800">Verify your email</CardTitle>
        <CardDescription>
          We sent a 6-digit OTP to <strong>{email}</strong>
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent>
            <FormField
              control={form.control}
              name="otp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>OTP Code</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="123456"
                      maxLength={6}
                      inputMode="numeric"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Verifying..." : "Verify email"}
            </Button>
            {onSkip && (
              <Button type="button" variant="ghost" className="w-full" onClick={onSkip}>
                Skip for now
              </Button>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
