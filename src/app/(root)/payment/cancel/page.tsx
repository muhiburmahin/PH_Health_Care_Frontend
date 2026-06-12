import Link from "next/link";
import { XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DASHBOARD_ROUTES } from "@/constants/routes";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg items-center px-4 py-16">
      <Card className="w-full border-brand-100">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <XCircle className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl text-brand-800">Payment Cancelled</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-muted-foreground">
            You cancelled the payment. Your appointment is still reserved — you can
            pay later from your appointments page.
          </p>
          <Button asChild>
            <Link href={DASHBOARD_ROUTES.patient.appointments}>
              Back to appointments
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
