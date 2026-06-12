"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PhoneOff } from "lucide-react";
import { toast } from "sonner";

import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/Layout/Loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { parseApiError } from "@/lib/api-error";
import { videoCallService } from "@/services";
import type { VideoCallToken } from "@/types";

interface VideoCallRoomProps {
  appointmentId: string;
}

export function VideoCallRoom({ appointmentId }: VideoCallRoomProps) {
  const { user } = useAuth();
  const appointmentsHref =
    user?.role === "DOCTOR"
      ? DASHBOARD_ROUTES.doctor.appointments
      : DASHBOARD_ROUTES.patient.appointments;
  const [tokenData, setTokenData] = useState<VideoCallToken | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isJoined, setIsJoined] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const localVideoRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<{
    leave: () => Promise<void>;
  } | null>(null);

  const loadToken = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await videoCallService.getTokenByAppointment(appointmentId);
      setTokenData(response.data ?? null);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadToken();
    return () => {
      clientRef.current?.leave().catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointmentId]);

  const joinCall = async () => {
    if (!tokenData || tokenData.provider !== "agora") {
      toast.error("Only Agora video calls are supported in the browser");
      return;
    }

    setIsJoining(true);
    try {
      const AgoraRTC = (await import("agora-rtc-sdk-ng")).default;
      const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
      clientRef.current = client;

      await client.join(
        String(tokenData.appId),
        tokenData.channelName,
        tokenData.token,
        tokenData.userId
      );

      const [microphoneTrack, cameraTrack] =
        await AgoraRTC.createMicrophoneAndCameraTracks();

      if (localVideoRef.current) {
        cameraTrack.play(localVideoRef.current);
      }

      await client.publish([microphoneTrack, cameraTrack]);

      client.on("user-published", async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        if (mediaType === "video" && user.videoTrack && remoteVideoRef.current) {
          user.videoTrack.play(remoteVideoRef.current);
        }
        if (mediaType === "audio" && user.audioTrack) {
          user.audioTrack.play();
        }
      });

      setIsJoined(true);
      toast.success("Joined video call");
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setIsJoining(false);
    }
  };

  const leaveCall = async () => {
    try {
      await clientRef.current?.leave();
      clientRef.current = null;
      setIsJoined(false);
      toast.success("Left video call");
    } catch (err) {
      toast.error(parseApiError(err).message);
    }
  };

  if (isLoading) return <PageLoader text="Preparing video call..." />;
  if (error) {
    return (
      <div className="space-y-4">
        <ErrorState message={error} onRetry={loadToken} />
        <div className="text-center">
          <Button asChild variant="outline">
            <Link href={appointmentsHref}>Back to appointments</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!tokenData) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-800">Video Consultation</h2>
          <p className="text-muted-foreground">
            with Dr. {tokenData.participants.doctor.name}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href={appointmentsHref}>Back to appointments</Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-brand-100 overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">You</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div
              ref={localVideoRef}
              className="aspect-video w-full bg-brand-900"
            />
          </CardContent>
        </Card>
        <Card className="border-brand-100 overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              {tokenData.participants.doctor.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div
              ref={remoteVideoRef}
              className="flex aspect-video w-full items-center justify-center bg-brand-900 text-white/60"
            >
              Waiting for doctor...
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center gap-3">
        {!isJoined ? (
          <Button size="lg" onClick={joinCall} disabled={isJoining}>
            {isJoining ? "Joining..." : "Join call"}
          </Button>
        ) : (
          <Button size="lg" variant="destructive" onClick={leaveCall}>
            <PhoneOff className="h-4 w-4" />
            Leave call
          </Button>
        )}
      </div>
    </div>
  );
}
