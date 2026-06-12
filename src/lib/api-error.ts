import type { AxiosError } from "axios";
import type { ApiErrorResponse } from "@/types";

export class ApiError extends Error {
  statusCode: number;
  errorSources: { path: string; message: string }[];

  constructor(
    message: string,
    statusCode = 500,
    errorSources: { path: string; message: string }[] = []
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errorSources = errorSources;
  }
}

export function parseApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  const axiosError = error as AxiosError<ApiErrorResponse>;
  const statusCode = axiosError.response?.status ?? 500;
  const data = axiosError.response?.data;

  if (data && typeof data === "object" && "message" in data) {
    return new ApiError(
      data.message || "Something went wrong",
      statusCode,
      data.errorSources ?? []
    );
  }

  if (axiosError.message === "Network Error") {
    return new ApiError(
      "Unable to connect to the server. Please check your connection.",
      0
    );
  }

  return new ApiError(axiosError.message || "Something went wrong", statusCode);
}

export function getFieldErrors(
  error: unknown
): Record<string, string> {
  const apiError = parseApiError(error);
  const fieldErrors: Record<string, string> = {};

  apiError.errorSources.forEach((source) => {
    const field = source.path.split("=>").pop()?.trim() ?? source.path;
    fieldErrors[field] = source.message;
  });

  return fieldErrors;
}
