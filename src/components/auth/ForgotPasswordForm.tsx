"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import { PUBLIC_ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { applyApiErrorsToForm } from "@/lib/form-error";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from "@/lib/validations/auth";
import { forgotPassword, resetPassword } from "@/store/slices/authSlice";

type Step = "email" | "reset";

export function ForgotPasswordForm() {
  const router = useRouter();
  const { sendForgotPassword, sendResetPassword, clearError } = useAuth();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onEmailSubmit = async (values: ForgotPasswordFormValues) => {
    setIsSubmitting(true);
    clearError();
    try {
      const result = await sendForgotPassword(values);
      if (forgotPassword.fulfilled.match(result)) {
        setEmail(values.email);
        setStep("reset");
        toast.success(result.payload ?? "OTP sent to your email");
      } else {
        toast.error((result.payload as string) ?? "Failed to send OTP");
      }
    } catch (error) {
      const message = applyApiErrorsToForm(error, emailForm.setError);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onResetSubmit = async (values: ResetPasswordFormValues) => {
    setIsSubmitting(true);
    try {
      const result = await sendResetPassword({
        email,
        otp: values.otp,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      if (resetPassword.fulfilled.match(result)) {
        toast.success(result.payload ?? "Password reset successful");
        router.push(PUBLIC_ROUTES.login);
      } else {
        toast.error((result.payload as string) ?? "Password reset failed");
      }
    } catch (error) {
      const message = applyApiErrorsToForm(error, resetForm.setError);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === "reset") {
    return (
      <Card className="border-brand-100 shadow-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-brand-800">Reset password</CardTitle>
          <CardDescription>
            Enter the OTP sent to <strong>{email}</strong>
          </CardDescription>
        </CardHeader>
        <Form {...resetForm}>
          <form onSubmit={resetForm.handleSubmit(onResetSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={resetForm.control}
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
              <FormField
                control={resetForm.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={resetForm.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm new password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Resetting..." : "Reset password"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => setStep("email")}
              >
                Back
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    );
  }

  return (
    <Card className="border-brand-100 shadow-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl text-brand-800">Forgot password</CardTitle>
        <CardDescription>
          Enter your email and we&apos;ll send you an OTP to reset your password
        </CardDescription>
      </CardHeader>
      <Form {...emailForm}>
        <form onSubmit={emailForm.handleSubmit(onEmailSubmit)}>
          <CardContent>
            <FormField
              control={emailForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Sending OTP..." : "Send OTP"}
            </Button>
            <Link
              href={PUBLIC_ROUTES.login}
              className="text-center text-sm text-brand-600 hover:underline"
            >
              Back to login
            </Link>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
