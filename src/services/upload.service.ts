import { api } from "@/lib/axios";
import type { ApiResponse } from "@/types";

export interface UploadResult {
  url: string;
  publicId: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  resourceType: string;
  originalFilename?: string;
}

export const uploadService = {
  async uploadImage(file: File, folder = "general") {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post<ApiResponse<UploadResult>>(
      `/upload/image?folder=${folder}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data;
  },

  async uploadDocument(file: File, folder = "medical-reports") {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post<ApiResponse<UploadResult>>(
      `/upload/document?folder=${folder}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data;
  },
};
