"use client";

import ProfileNavbar from "@/components/layout/profilenavbar";
import { TABS, type BookingTabKey } from "@/data/bookings";
import { BookingCard } from "@/features/profile/viewbooking";
import ViewBookingDetails from "@/features/profile/viewbookingdetails";
import { toDisplayBooking } from "@/features/profile/booking-display";
import { usePersonalBookings } from "@/hooks/usePersonalBookings";
import { useMemo, useState } from "react";
import "@/features/profile/profile.css";

export default function BookingPage() {
  const [tab, setTab] = useState<BookingTabKey>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const query = usePersonalBookings();
  const bookings = useMemo(() => (query.data ?? []).map(toDisplayBooking), [query.data]);
  const filtered = useMemo(() => tab === "all" ? bookings : bookings.filter((booking) => booking.status === tab), [bookings, tab]);
  const selectedBooking = !query.isError && bookings.find((booking) => booking.id === selectedId);

  return (
    <div className="min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]">
      <ProfileNavbar active="booking" />
      <div className="account-profile profile-bookings">
        {selectedBooking ? (
          <ViewBookingDetails booking={selectedBooking} onBack={() => setSelectedId(null)} />
        ) : (
          <main className="mx-auto max-w-[1040px] space-y-5 px-4 py-8 sm:px-7">
            <header className="flex flex-wrap items-end justify-between gap-3">
              <div><h1>Your stays</h1><p className="mt-2 text-[13px] text-[var(--kifaru-body)]">Your personal bookings and stay details.</p></div>
              <button type="button" onClick={() => void query.refetch()} disabled={query.isFetching} className="rounded-lg border border-black/15 bg-white px-3 py-2 text-xs font-medium disabled:opacity-50">{query.isFetching ? "Refreshing..." : "Refresh bookings"}</button>
            </header>

            <div role="tablist" aria-label="Booking status" className="flex flex-wrap gap-1.5">
              {TABS.map((item) => <button key={item.key} type="button" role="tab" id={`booking-tab-${item.key}`} aria-controls="booking-list" aria-selected={tab === item.key} className={`rounded-full border px-3.5 py-2 text-[13px] transition-colors ${tab === item.key ? "border-[var(--kifaru-accent)] bg-[var(--kifaru-chip)]" : "border-black/10 text-[var(--kifaru-body)] hover:text-[var(--kifaru-primary)]"}`} onClick={() => setTab(item.key)}>{item.label}</button>)}
            </div>

            <section id="booking-list" role="tabpanel" aria-labelledby={`booking-tab-${tab}`} className="flex flex-col gap-3.5">
              {query.isError ? (
                <div role="alert" className="rounded-lg border border-black/10 bg-white p-10 text-center text-[13px] text-[var(--kifaru-body)]"><p>Unable to load your bookings. Please try again.</p><button type="button" disabled={query.isFetching} className="mt-3 text-xs font-medium underline disabled:opacity-50" onClick={() => void query.refetch()}>Retry bookings</button></div>
              ) : query.isPending ? (
                <div role="status" className="rounded-lg border border-black/10 bg-white p-10 text-center text-[13px] text-[var(--kifaru-body)]">Loading your bookings...</div>
              ) : filtered.length === 0 ? (
                <div className="rounded-lg border border-dashed border-black/15 p-10 text-center text-[13px] text-[var(--kifaru-body)]">{bookings.length === 0 ? "You haven't made any bookings yet." : "No bookings in this category yet."}</div>
              ) : filtered.map((booking) => <BookingCard key={booking.id} booking={booking} onOpen={setSelectedId} />)}
            </section>
          </main>
        )}
      </div>
    </div>
  );
}
