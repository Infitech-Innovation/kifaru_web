"use client";

import { useParams, useRouter } from "next/navigation";
import ProfileNavbar from "@/components/layout/profilenavbar";
import { BOOKINGS } from "@/data/bookings";
import ViewBookingDetails from "@/features/profile/viewbookingdetails";

export default function BookingDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const bookingId = Number(params.id);
  const booking = BOOKINGS.find((item) => item.id === bookingId);

  if (!booking) {
    return (
      <div className="min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]">
        <ProfileNavbar active="booking" />
        <main className="mx-auto max-w-[1040px] px-7 py-10 max-sm:px-4">
          <div className="rounded-lg border border-black/10 bg-white/70 p-8 text-center text-[var(--kifaru-body)]">Booking not found.</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]">
      <ProfileNavbar active="booking" />
      <ViewBookingDetails booking={booking} onBack={() => router.back()} />
    </div>
  );
}
