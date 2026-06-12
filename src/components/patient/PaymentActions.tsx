"use client";

import { useState } from "react";
import { CreditCard, Wallet } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { parseApiError } from "@/lib/api-error";
import { paymentService } from "@/services";

interface PaymentActionsProps {
  appointmentId: string;
  disabled?: boolean;
}

export function PaymentActions({
  appointmentId,
  disabled = false,
}: PaymentActionsProps) {
  const [loadingProvider, setLoadingProvider] = useState<
    "stripe" | "sslcommerz" | null
  >(null);

  const payWithStripe = async () => {
    setLoadingProvider("stripe");
    try {
      const response = await paymentService.createStripeCheckout(appointmentId);
      const url = response.data?.checkoutUrl;
      if (url) {
        window.location.href = url;
      } else {
        toast.error("Stripe checkout URL not available");
      }
    } catch (error) {
      toast.error(parseApiError(error).message);
    } finally {
      setLoadingProvider(null);
    }
  };

  const payWithSslcommerz = async () => {
    setLoadingProvider("sslcommerz");
    try {
      const response = await paymentService.createSslcommerzSession(appointmentId);
      const url = response.data?.gatewayPageUrl;
      if (url) {
        window.location.href = url;
      } else {
        toast.error("SSLCommerz gateway URL not available");
      }
    } catch (error) {
      toast.error(parseApiError(error).message);
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="sm"
        disabled={disabled || loadingProvider !== null}
        onClick={payWithStripe}
      >
        <CreditCard className="h-4 w-4" />
        {loadingProvider === "stripe" ? "Redirecting..." : "Pay (Stripe)"}
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={disabled || loadingProvider !== null}
        onClick={payWithSslcommerz}
      >
        <Wallet className="h-4 w-4" />
        {loadingProvider === "sslcommerz" ? "Redirecting..." : "Pay (BDT)"}
      </Button>
    </div>
  );
}
