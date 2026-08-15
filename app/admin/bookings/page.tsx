"use client";

import { useMemo, useState } from "react";
import { BOOKINGS, TABS, type BookingTabKey } from "@/data/bookings";
import { BookingCard } from "@/features/profile/viewbooking";
import ViewBookingDetails from "@/features/profile/viewbookingdetails";

export default function AdminBookingsPage() {
  const [tab, setTab] = useState<BookingTabKey>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (tab === "all") return BOOKINGS;
    return BOOKINGS.filter((booking) => booking.status === tab);
  }, [tab]);

  const selectedBooking = BOOKINGS.find((booking) => booking.id === selectedId) || null;

  return (
    <div className="min-h-screen bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]">
      {selectedBooking ? (
        <ViewBookingDetails booking={selectedBooking} onBack={() => setSelectedId(null)} context="admin" />
      ) : (
        <main className="mx-auto max-w-[1040px] px-7 py-10 max-sm:px-4 max-sm:py-7">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)] max-sm:text-[28px]">
                Bookings
              </h1>
            </div>
            <div>
              <p className="mb-2 font-serif text-3xl font-medium text-[var(--kifaru-accent)]">
                Friday, 19 July
              </p>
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
            {filtered.length === 0 ? (
              <div className="rounded-lg border border-dashed border-black/10 p-14 text-center text-[var(--kifaru-body)]">
                No bookings in this category yet.
              </div>
            ) : (
              filtered.map((booking) => (
                <BookingCard key={booking.id} booking={booking} onOpen={setSelectedId} />
              ))
            )}
          </div>
        </main>
      )}
    </div>
  );
}
