import type { PropertyBookingsResponse } from "@/types/booking.types";

function datePart(value: string | null | undefined) {
  return typeof value === "string" && value.length >= 10 ? value.slice(0, 10) : undefined;
}

export function buildBookingCalendar(calendar: PropertyBookingsResponse | undefined, today = new Date()) {
  const availableDates: string[] = [];
  const bookedDates: string[] = [];
  if (!calendar) return { availableDates, bookedDates };

  // Null bounds mean the API has not limited the calendar range.
  const start = datePart(calendar.start_date);
  const end = datePart(calendar.end_date);
  const events = (calendar.events ?? []).flatMap((event) => {
    const eventStart = datePart(event.start_date);
    const eventEnd = datePart(event.end_date);
    return event.status !== "cancelled" && (event.type === "booking" || event.type === "maintenance") && eventStart && eventEnd
      ? [{ start: eventStart, end: eventEnd }]
      : [];
  });

  for (let index = 0; index <= 365; index++) {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    if (events.some((event) => iso >= event.start && iso < event.end)) {
      bookedDates.push(iso);
    } else if ((!start || iso >= start) && (!end || iso <= end)) {
      availableDates.push(iso);
    }
  }
  return { availableDates, bookedDates };
}
