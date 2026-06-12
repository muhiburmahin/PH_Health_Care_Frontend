import type { UseFormSetError, FieldValues, Path } from "react-hook-form";
import { getFieldErrors, parseApiError } from "@/lib/api-error";

export function applyApiErrorsToForm<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>
): string {
  const apiError = parseApiError(error);
  const fieldErrors = getFieldErrors(error);

  Object.entries(fieldErrors).forEach(([field, message]) => {
    setError(field as Path<T>, { message });
  });

  return apiError.message;
}
