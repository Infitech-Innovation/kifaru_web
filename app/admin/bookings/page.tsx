"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  TABS,
  type AccommodationDisplayType,
  type Booking as DisplayBooking,
  type BookingTabKey,
} from "@/data/bookings";
import { BookingCard } from "@/features/profile/viewbooking";
import ViewBookingDetails from "@/features/profile/viewbookingdetails";
import BookingStatusDialog from "@/features/admin/bookings/booking-status-dialog";
import { useAdminBookings } from "@/hooks/useAdminBookings";
import { bookingApi } from "@/services/booking.endpoints";
import type { Booking } from "@/types/booking.types";
import type { PaymentStatus } from "@/types/payment.types";

function toDisplayBooking(booking: Booking): DisplayBooking {
  const paymentStatus: PaymentStatus | null =
    booking.payment_status === "completed" ||
    booking.payment_status === "pending" ||
    booking.payment_status === "failed"
      ? booking.payment_status
      : null;

  const accommodationType: AccommodationDisplayType =
    booking.accommodation_type === "master_bedroom" ? "suite" : "apartment";

  return {
    id: booking.id,
    booking_reference: booking.booking_reference,
    property_name: booking.property_name,
    property_location: booking.property_location,
    accommodation_type: accommodationType,
    check_in: booking.check_in,
    check_out: booking.check_out,
    total_days: booking.total_days,
    total_amount: booking.total_amount,
    status: booking.status,
    payment_status: paymentStatus,
    guest_type: booking.guest_type,
    stay_type: booking.stay_type,
    number_of_guests: booking.number_of_guests,
    number_of_adults: booking.number_of_adults,
    number_of_children: booking.number_of_children,
    full_name: booking.full_name,
    email: booking.email,
    phone: booking.phone,
    id_passport_number: booking.id_passport_number,
    dog_included: booking.dog_included,
    jacuzzi_reservation: booking.jacuzzi_reservation,
    special_requests: booking.special_requests,
    created_at: booking.created_at,
  };
}

export default function AdminBookingsPage() {
  const [tab, setTab] = useState<BookingTabKey>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const { data: response, isPending, isError, refetch } = useAdminBookings();
  const details = useQuery({
    queryKey: ["admin", "booking", selectedId],
    queryFn: () => bookingApi.getById(selectedId!),
    enabled: selectedId !== null,
  });
  const bookings = useMemo(
    () => (response ?? []).map(toDisplayBooking),
    [response],
  );

  const filtered = useMemo(() => {
    if (tab === "all") return bookings;
    return bookings.filter((booking) => booking.status === tab);
  }, [bookings, tab]);

  const selectedBooking = details.data ? toDisplayBooking(details.data) : null;

  return (
    <div className="min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]">
      {selectedId !== null ? selectedBooking ? (
        <>
          <ViewBookingDetails booking={selectedBooking} onBack={() => { setStatusDialogOpen(false); setSelectedId(null); }} context="admin" onUpdateStatus={() => { setCancelling(false); setStatusDialogOpen(true); }} onCancelBooking={() => { setCancelling(true); setStatusDialogOpen(true); }} />
          {statusDialogOpen && <BookingStatusDialog key={selectedBooking.id} booking={selectedBooking} initialStatus={cancelling ? "cancelled" : null} onClose={() => setStatusDialogOpen(false)} />}
        </>
      ) : (
        <main className="admin-page mx-auto w-full max-w-[1040px] pb-10">
          <button type="button" className="mb-6 underline" onClick={() => setSelectedId(null)}>Back to bookings</button>
          {details.isPending ? <LoadingSkeleton label="Loading booking details" variant="list" /> : <div role="alert">Unable to load booking details. <button type="button" className="underline" onClick={() => void details.refetch()}>Try again</button></div>}
        </main>
      ) : (
        <main className="admin-page mx-auto w-full max-w-[1040px] pb-10">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)] max-sm:text-[28px]">
                Bookings
              </h1>
            </div>
          </div>

          <svg className="my-7 h-9 w-full opacity-60" viewBox="0 0 1000 40" preserveAspectRatio="none">
            <path
              d="M0 20 Q 60 5, 120 20 T 240 20 T 360 20 T 480 20 T 600 20 T 720 20 T 840 20 T 960 20 T 1080 20"
              fill="none"
              stroke="var(--kifaru-accent)"
              strokeWidth="1"
              opacity="0.7"
            />
            <path
              d="M0 28 Q 60 15, 120 28 T 240 28 T 360 28 T 480 28 T 600 28 T 720 28 T 840 28 T 960 28 T 1080 28"
              fill="none"
              stroke="var(--kifaru-nature)"
              strokeWidth="1"
              opacity="0.35"
            />
          </svg>

          <div className="mb-5 flex flex-wrap gap-1.5">
            {TABS.map((item) => (
              <button
                key={item.key}
                className={
                  "rounded-full border px-3.5 py-2 text-[13px] transition-colors " +
                  (tab === item.key
                    ? "border-[var(--kifaru-accent)] bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]"
                    : "border-black/10 bg-transparent text-[var(--kifaru-body)] hover:text-[var(--kifaru-primary)]")
                }
                onClick={() => setTab(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3.5">
            {isPending ? (
              <LoadingSkeleton label="Loading bookings" variant="list" />
            ) : isError ? (
              <div className="rounded-lg border border-dashed border-black/10 p-14 text-center text-[var(--kifaru-body)]">
                Unable to load bookings.{" "}
                <button type="button" className="underline" onClick={() => refetch()}>
                  Try again
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-lg border border-dashed border-black/10 p-14 text-center text-[var(--kifaru-body)]">
                No bookings in this category yet.
              </div>
            ) : (
              filtered.map((booking) => (
                <BookingCard key={booking.id} booking={booking} onOpen={setSelectedId} context="admin" />
              ))
            )}
          </div>
        </main>
      )}
    </div>
  );
}
