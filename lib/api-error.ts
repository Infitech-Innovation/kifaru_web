import { isAxiosError } from "axios";

function collectMessages(value: unknown, prefix = "", depth = 0): string[] {
  if (depth > 4 || value == null) return [];
  if (typeof value === "string") return value.trim() ? [prefix ? `${prefix}: ${value.trim()}` : value.trim()] : [];
  if (Array.isArray(value)) return value.flatMap((item) => collectMessages(item, prefix, depth + 1));
  if (typeof value !== "object") return [];

  return Object.entries(value).flatMap(([key, item]) => {
    if (["status", "status_code", "code"].includes(key)) return [];
    const label = ["detail", "message", "error", "errors", "non_field_errors", "suggestion"].includes(key)
      ? prefix
      : [prefix, key.replace(/_/g, " ")].filter(Boolean).join(" · ");
    return collectMessages(item, label, depth + 1);
  });
}

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (isAxiosError(error)) {
    const messages = collectMessages(error.response?.data);
    if (messages.length) return [...new Set(messages)].join(" ");
    if (!error.response) return "Unable to reach the server. Please check your connection and try again.";
    return fallback;
  }
  return error instanceof Error && error.message ? error.message : fallback;
}
