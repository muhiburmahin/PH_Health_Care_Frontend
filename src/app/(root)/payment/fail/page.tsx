import Link from "next/link";
import { AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DASHBOARD_ROUTES } from "@/constants/routes";

export default function PaymentFailPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg items-center px-4 py-16">
      <Card className="w-full border-brand-100">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl text-brand-800">Payment Failed</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-muted-foreground">
            Something went wrong with your payment. Please try again from your
            appointments page.
          </p>
          <Button asChild>
            <Link href={DASHBOARD_ROUTES.patient.appointments}>
              Try again
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
