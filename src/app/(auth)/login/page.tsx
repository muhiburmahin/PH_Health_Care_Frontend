import { Suspense } from "react";

import { LoginForm } from "@/components/auth";
import { PageLoader } from "@/components/Layout/Loader";

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader text="Loading..." />}>
      <LoginForm />
    </Suspense>
  );
}
