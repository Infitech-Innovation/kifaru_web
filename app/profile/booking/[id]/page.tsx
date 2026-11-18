"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { useParams, useRouter } from "next/navigation";
import ProfileNavbar from "@/components/layout/profilenavbar";
import ViewBookingDetails from "@/features/profile/viewbookingdetails";
import { toDisplayBooking } from "@/features/profile/booking-display";
import { usePersonalBookings } from "@/hooks/usePersonalBookings";
import "@/features/profile/profile.css";

export default function BookingDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const query = usePersonalBookings();
  const booking = !query.isError && query.data?.find((item) => item.id === Number(params.id));

  return <div className="min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]">
    <ProfileNavbar active="booking" />
    <div className="account-profile profile-bookings">
      {query.isError ? <main className="mx-auto max-w-[1040px] space-y-3 px-4 py-8"><p role="alert">Unable to load your booking.</p><button type="button" disabled={query.isFetching} onClick={() => void query.refetch()} className="text-xs underline">Retry</button></main>
        : query.isPending ? <LoadingSkeleton label="Loading booking" />
        : booking ? <ViewBookingDetails booking={toDisplayBooking(booking)} onBack={() => router.push("/profile/booking")} />
        : <main className="mx-auto max-w-[1040px] space-y-3 px-4 py-8"><p>Booking not found in your personal bookings.</p><button type="button" onClick={() => router.push("/profile/booking")} className="text-xs underline">Back to your bookings</button></main>}
    </div>
  </div>;
}
