"use client";

import { use } from "react";

import { DoctorDetailView } from "@/components/doctors";

export default function DoctorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <DoctorDetailView doctorId={id} />;
}
