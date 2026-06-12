export interface VideoCallToken {
  provider: "agora" | "zego";
  appId: string | number;
  channelName: string;
  userId: string;
  token: string;
  expiresIn: number;
  expiresAt: string;
  appointmentId: string;
  appointmentStatus: string;
  role: string;
  schedule: { startTime: string; endTime: string };
  participants: {
    patient: { name: string };
    doctor: { name: string };
  };
}
