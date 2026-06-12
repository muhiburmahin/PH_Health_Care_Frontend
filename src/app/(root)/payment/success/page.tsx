"use client";

import Link from "next/link";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle } from "lucide-react";

import { PageLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { paymentService } from "@/services";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const appointmentId = searchParams.get("appointmentId");
  const provider = searchParams.get("provider");
  const [message, setMessage] = useState("Payment successful!");
  const [isVerifying, setIsVerifying] = useState(Boolean(sessionId));

  useEffect(() => {
    const verify = async () => {
      if (!sessionId) {
        setIsVerifying(false);
        return;
      }
      try {
        const response = await paymentService.verifyStripeSession(sessionId);
        setMessage(response.message ?? "Payment verified successfully");
      } catch {
        setMessage("Payment received. Verification may take a moment.");
      } finally {
        setIsVerifying(false);
      }
    };
    verify();
  }, [sessionId]);

  if (isVerifying) return <PageLoader text="Verifying payment..." />;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg items-center px-4 py-16">
      <Card className="w-full border-brand-100">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl text-brand-800">Payment Successful</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-muted-foreground">{message}</p>
          {provider === "sslcommerz" && (
            <p className="text-sm text-muted-foreground">
              SSLCommerz payment is being processed.
            </p>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button asChild>
              <Link href={DASHBOARD_ROUTES.patient.appointments}>
                View appointments
              </Link>
            </Button>
            {appointmentId && (
              <Button asChild variant="outline">
                <Link href={`/patient/video-call/${appointmentId}`}>
                  Join video (when ready)
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PageLoader text="Loading..." />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
