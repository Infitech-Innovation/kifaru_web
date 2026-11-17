import { z } from "zod";
import type { Booking } from "@/types/booking.types";
import { isAxiosError } from "axios";

const profileFields = ["first_name", "last_name", "email", "phone_number", "whatsapp_number", "country_of_residence", "preferred_language"] as const;
const profileSchema = z.object({
  first_name: z.string().trim().min(1, "Enter your first name."),
  last_name: z.string().trim().min(1, "Enter your last name."),
  email: z.string().trim().email("Enter a valid email address."),
  phone_number: z.string().trim(),
  whatsapp_number: z.string().trim(),
  country_of_residence: z.string().trim(),
  preferred_language: z.string().trim(),
});

export function buildProfileUpdate(form: FormData, originalPreferences: Record<string, unknown> = {}) {
  const parsed = profileSchema.parse(Object.fromEntries(form));
  const payload = new FormData();
  for (const name of profileFields) payload.append(name, parsed[name]);
  const preferenceText = String(form.get("preferences") ?? "");
  const entries = preferenceText.split(/\r?\n/).filter((line) => line.trim()).map((line) => {
    const separator = line.indexOf(":");
    if (separator < 1 || !line.slice(0, separator).trim()) throw new Error("Write each preference as a name followed by a colon and its value.");
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    return [key, Object.hasOwn(originalPreferences, key) && value === String(originalPreferences[key]) ? originalPreferences[key] : value];
  });
  payload.append("special_preferences", JSON.stringify(Object.fromEntries(entries)));
  return payload;
}

export function profileError(error: unknown, fallback: string) {
  if (error instanceof z.ZodError) return error.issues[0]?.message || fallback;
  if (!isAxiosError(error)) return error instanceof Error ? error.message : fallback;
  const data = error.response?.data;
  if (!data || typeof data !== "object") return fallback;
  return Object.entries(data).flatMap(([key, value]) => {
    const message = typeof value === "string" ? value : Array.isArray(value) ? value.filter((item) => typeof item === "string").join(" ") : "";
    return message ? [`${["detail", "error", "message", "non_field_errors"].includes(key) ? "" : `${key.replaceAll("_", " ")}: `}${message}`] : [];
  }).join(" ") || fallback;
}

export function summarizeProfileBookings(bookings: Booking[]) {
  return {
    total: bookings.length,
    upcoming: bookings.filter((booking) => booking.status === "confirmed" || booking.status === "pending").length,
    completed: bookings.filter((booking) => booking.status === "completed").length,
    latest: [...bookings].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0],
  };
}
