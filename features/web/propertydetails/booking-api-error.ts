import { isAxiosError } from "axios";

export function bookingApiError(error: unknown, fallback: string) {
  if (!isAxiosError(error) || !error.response?.data || typeof error.response.data !== "object") return fallback;
  const data = error.response.data as Record<string, unknown>;
  const message = typeof data.message === "string" ? data.message : typeof data.detail === "string" ? data.detail : fallback;
  return typeof data.suggestion === "string" ? `${message} ${data.suggestion}` : message;
}
