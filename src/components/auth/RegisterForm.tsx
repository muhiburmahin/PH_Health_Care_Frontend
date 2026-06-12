"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";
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
import { DASHBOARD_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";
import { applyApiErrorsToForm } from "@/lib/form-error";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/lib/validations/auth";
import { authService } from "@/services";
import { useAppDispatch } from "@/store/hooks";
import { setUser } from "@/store/slices/authSlice";

type RegisterStep = "form" | "verify";

export function RegisterForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<RegisterStep>("form");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setIsSubmitting(true);
    try {
      const response = await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      if (response.success && response.data) {
        dispatch(setUser(response.data.user));
        setRegisteredEmail(values.email);
        setStep("verify");
        toast.success(
          response.message ?? "Registration successful. Please verify your email."
        );
      }
    } catch (error) {
      const message = applyApiErrorsToForm(error, form.setError);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === "verify") {
    return (
      <VerifyEmailForm
        email={registeredEmail}
        onSkip={() => router.push(DASHBOARD_ROUTES.patient.overview)}
      />
    );
  }

  return (
    <Card className="border-brand-100 shadow-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl text-brand-800">Create account</CardTitle>
        <CardDescription>Register as a patient to book appointments</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" autoComplete="name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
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
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      autoComplete="new-password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      autoComplete="new-password"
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
              {isSubmitting ? "Creating account..." : "Create account"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href={PUBLIC_ROUTES.login}
                className="font-medium text-brand-600 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
