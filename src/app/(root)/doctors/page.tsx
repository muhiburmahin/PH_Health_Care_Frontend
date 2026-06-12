import { Suspense } from "react";

import { DoctorsList } from "@/components/doctors";
import { PageLoader } from "@/components/Layout/Loader";

export default function DoctorsPage() {
  return (
    <Suspense fallback={<PageLoader text="Loading doctors..." />}>
      <DoctorsList />
    </Suspense>
  );
}
