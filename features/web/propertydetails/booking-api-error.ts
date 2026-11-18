import { getApiErrorMessage } from "@/lib/api-error";

export function bookingApiError(error: unknown, fallback: string) {
  return getApiErrorMessage(error, fallback);
}
