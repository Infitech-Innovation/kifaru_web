import { BOOKINGS } from "@/data/bookings";
import type { Booking } from "@/data/bookings";
import type { AdminTransaction } from "@/types/transaction.types";
import type { PaymentStatus } from "@/types/payment.types";

const bookingsWithPayment = BOOKINGS.filter(
  (booking): booking is Booking & { payment_status: PaymentStatus } =>
    booking.payment_status !== null,
);

export const ADMIN_TRANSACTIONS: AdminTransaction[] = bookingsWithPayment.map((booking, index) => {
  const isMpesa = index % 2 === 0;
  const isCompleted = booking.payment_status === "completed";

  return {
    id: index + 1,
    booking: booking.id,
    booking_reference: booking.booking_reference,
    guest_name: booking.full_name ?? "Guest unavailable",
    property_name: booking.property_name,
    payment_method: isMpesa ? "mpesa" : "card",
    amount: booking.total_amount,
    currency: "EUR",
    card_number_last4: isMpesa ? null : ["4242", "1881", "9012"][index % 3],
    card_type: isMpesa ? null : ["Visa", "Mastercard", "Visa"][index % 3],
    transaction_id: `TXN-${booking.booking_reference.replace("KFR-", "")}`,
    payment_status: booking.payment_status,
    mpesa_receipt_number: isMpesa ? `MPESA${booking.id}${booking.booking_reference.slice(-3)}` : null,
    mpesa_phone_number: isMpesa ? booking.phone ?? null : null,
    paystack_reference: `PSK-${booking.booking_reference}`,
    paystack_access_code: `AC-${booking.id}-${booking.booking_reference.slice(-3)}`,
    authorization_url: "",
    created_at: booking.created_at,
    completed_at: isCompleted ? booking.created_at : null,
    failure_reason: booking.payment_status === "failed" ? "Payment authorization failed" : null,
  };
});
