"use client";

import { use } from "react";

import { VideoCallRoom } from "@/components/video/VideoCallRoom";

export default function PatientVideoCallPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = use(params);
  return <VideoCallRoom appointmentId={appointmentId} />;
}
