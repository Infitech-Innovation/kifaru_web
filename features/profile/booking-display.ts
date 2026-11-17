import type { Booking } from "@/types/booking.types";
import type { Booking as DisplayBooking } from "@/data/bookings";

export function toDisplayBooking(booking: Booking): DisplayBooking {
  const paymentStatus = booking.payment_status;
  return {
    ...booking,
    accommodation_type: booking.accommodation_type === "master_bedroom" ? "suite" : "apartment",
    payment_status: paymentStatus === "completed" || paymentStatus === "pending" || paymentStatus === "failed" ? paymentStatus : null,
  };
}
