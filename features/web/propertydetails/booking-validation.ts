import { differenceInCalendarDays, format, isValid, parseISO, startOfDay } from "date-fns";
import { z } from "zod";

export const bookingDetailsSchema = z.object({
  name: z.string().trim().min(1, "Full name is required").max(100, "Full name is too long"),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(20).regex(/^[+\d\s()-]+$/, "Enter a valid phone number"),
  idNumber: z.string().trim().max(50, "ID / Passport number is too long"),
  accommodation: z.enum(["master_bedroom", "full_apartment"]),
  adults: z.number().int().min(1, "At least 1 adult is required"),
  children: z.number().int().min(0, "Enter a valid number of children"),
});

export function validateBookingDates(
  checkIn: string | null,
  checkOut: string | null,
  minNights: number,
  availableDates: string[],
  bookedDates: string[],
  today = new Date(),
) {
  if (!checkIn || !checkOut) return { valid: false, nights: 0, error: "" };
  const from = parseISO(checkIn);
  const to = parseISO(checkOut);
  if (!isValid(from) || !isValid(to)) return { valid: false, nights: 0, error: "Choose valid dates." };
  const nights = differenceInCalendarDays(to, from);
  if (from < startOfDay(today) || nights <= 0) return { valid: false, nights, error: "Choose a future stay with checkout after check-in." };
  const available = new Set(availableDates);
  const booked = new Set(bookedDates);
  for (let index = 0; index < nights; index++) {
    const date = new Date(from);
    date.setDate(from.getDate() + index);
    const iso = format(date, "yyyy-MM-dd");
    if (booked.has(iso) || !available.has(iso)) return { valid: false, nights, error: "These dates overlap an unavailable stay. Please choose another range." };
  }
  if (!available.has(checkOut) || booked.has(checkOut)) return { valid: false, nights, error: "Please choose an available checkout date." };
  if (nights < minNights) return { valid: false, nights, error: `Please select at least ${minNights} night${minNights === 1 ? "" : "s"}.` };
  return { valid: true, nights, error: "" };
}
