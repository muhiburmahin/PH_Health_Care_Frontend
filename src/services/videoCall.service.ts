import { api } from "@/lib/axios";
import type { ApiResponse, VideoCallToken } from "@/types";

export const videoCallService = {
  async getTokenByAppointment(appointmentId: string, provider?: "agora" | "zego") {
    const { data } = await api.get<ApiResponse<VideoCallToken>>(
      `/video-call/appointment/${appointmentId}/token`,
      { params: provider ? { provider } : undefined }
    );
    return data;
  },
};
