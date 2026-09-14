"use client";

import { useState } from "react";
import { PAYMENT_META, STATUS_META } from "@/data/bookings";
import type { Booking } from "@/data/bookings";
import type { BookingStatus } from "@/types/booking.types";
import type { PaymentStatus } from "@/types/payment.types";

const STAY_TYPE_LABEL: Record<string, string> = {
  room_only: "Room only",
  bed_breakfast: "Bed & breakfast",
  full_board: "Full board",
};

const GUEST_TYPE_LABEL: Record<string, string> = {
  first_time: "First-time guest",
  returning: "Returning guest",
};

type ViewBookingDetailsProps = {
  booking: Booking;
  onBack: () => void;
  context?: "guest" | "admin";
};

function formatKES(amount: string | number) {
  return "KES " + Number(amount).toLocaleString("en-KE");
}

function formatDateLong(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${date} - ${time}`;
}

function hoursSince(iso: string) {
  const then = new Date(iso).getTime();
  const h = Math.round((Date.now() - then) / 3600000);
  if (h < 1) return "just now";
  if (h < 24) return `${h} hr ago`;
  return `${Math.round(h / 24)} d ago`;
}

function ratePerNight(booking: Booking) {
  return "KES " + Math.round(Number(booking.total_amount) / booking.total_days).toLocaleString("en-KE");
}

function isFutureBooking(booking: Booking) {
  return new Date(booking.check_in + "T00:00:00").getTime() > Date.now();
}

function canCancelBooking(booking: Booking) {
  return booking.payment_status === "completed" && isFutureBooking(booking) && booking.status !== "cancelled" && booking.status !== "completed";
}

function needsPayment(booking: Booking) {
  return booking.payment_status !== "completed" && booking.status !== "cancelled";
}

function isFullyPaid(booking: Booking) {
  return booking.payment_status === "completed";
}

function statusDotClass(status: BookingStatus) {
  const classes: Record<BookingStatus, string> = {
    pending: "bg-[var(--kifaru-accent)]",
    confirmed: "bg-[var(--kifaru-nature)]",
    completed: "bg-slate-500",
    cancelled: "bg-[var(--kifaru-danger)]",
  };
  return classes[status];
}

function paymentBadgeClass(status: PaymentStatus) {
  const classes: Record<PaymentStatus, string> = {
    completed: "border-[color:color-mix(in_srgb,var(--kifaru-nature)_28%,transparent)] text-[var(--kifaru-nature)]",
    pending: "border-[color:color-mix(in_srgb,var(--kifaru-accent)_35%,transparent)] text-[var(--kifaru-accent)]",
    failed: "border-[color:color-mix(in_srgb,var(--kifaru-danger)_35%,transparent)] text-[var(--kifaru-danger)]",
  };
  return classes[status];
}

function DetailRow({ label, children, block = false }: { label: string; children: React.ReactNode; block?: boolean }) {
  return (
    <div className={`flex gap-4 border-b border-black/10 py-3 text-[13.5px] last:border-b-0 last:pb-0 max-sm:flex-col max-sm:gap-1 ${block ? "flex-col" : "justify-between"}`}>
      <span className="w-24 shrink-0 font-mono text-xs uppercase tracking-[0.06em] text-[var(--kifaru-body)] max-sm:w-auto">{label}</span>
      <span className={`flex-1 text-[var(--kifaru-primary)] ${block ? "text-left" : "text-right max-sm:text-left"}`}>{children}</span>
    </div>
  );
}

const panelClass = "rounded-lg border border-black/10 bg-white/70 p-6 shadow-sm";
const actionClass = "mt-2.5 block w-full rounded-lg border border-black/10 bg-transparent px-4 py-3 text-left text-[13.5px] text-[var(--kifaru-primary)] transition-colors hover:bg-white";

export default function ViewBookingDetails({ booking, onBack, context = "guest" }: ViewBookingDetailsProps) {
  const [notes, setNotes] = useState("");
  const isAdmin = context === "admin";
  const status = STATUS_META[booking.status];
  const payment = PAYMENT_META[booking.payment_status] || null;
  const showPayment = needsPayment(booking);
  const showCancel = canCancelBooking(booking);
  const showReceipt = isFullyPaid(booking) && !showCancel;

  const extras: string[] = [];
  if (booking.jacuzzi_reservation) extras.push("Jacuzzi reserved");
  if (booking.dog_included) extras.push("Travelling with a dog");

  return (
    <main className="mx-auto max-w-[1040px] px-7 py-10 max-sm:px-4 max-sm:py-7">
      <button className="mb-6 border-0 bg-transparent p-0 text-sm text-[var(--kifaru-body)] hover:text-[var(--kifaru-primary)]" onClick={onBack}>
        {isAdmin ? "Back to bookings" : "Back to your stays"}
      </button>

      <div className="grid grid-cols-[1.5fr_1fr] items-start gap-5 max-md:grid-cols-1">
        <div className="flex flex-col gap-5">
          <section className={panelClass}>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-5">
              <div>
                <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--kifaru-accent)]">
                  {isAdmin ? "Booking management" : "Booking"}
                </p>
                <h2 className="m-0 font-serif text-2xl font-medium text-[var(--kifaru-primary)]">{booking.property_name}</h2>
                {isAdmin ? (
                  <p className="mt-2 text-sm text-[var(--kifaru-body)]">
                    {booking.full_name} - <span className="font-mono">{booking.booking_reference}</span>
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--kifaru-background)] px-2.5 py-1 text-[11.5px] text-[var(--kifaru-primary)]">
                  <i className={"h-1.5 w-1.5 rounded-full " + statusDotClass(booking.status)} /> {status.label}
                </span>
                {payment && (
                  <span className={"rounded-full border bg-transparent px-2.5 py-1 text-[11.5px] " + paymentBadgeClass(booking.payment_status)}>
                    {payment.label}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col">
              <DetailRow label="Stay">
                {formatDateLong(booking.check_in)} <span className="text-xs text-[var(--kifaru-body)]">({hoursSince(booking.created_at)})</span>
              </DetailRow>
              <DetailRow label="Checking out">{formatDateLong(booking.check_out)}</DetailRow>
              <DetailRow label="Nights">{booking.total_days} nights - {STAY_TYPE_LABEL[booking.stay_type] || booking.stay_type}</DetailRow>
              <DetailRow label="Rate">
                {ratePerNight(booking)} / night - <span className="text-[var(--kifaru-accent)]">{formatKES(booking.total_amount)} total</span>
              </DetailRow>
              <DetailRow label="Reference"><span className="font-mono">{booking.booking_reference}</span></DetailRow>
              <DetailRow label="Booked">{formatDateTime(booking.created_at)}</DetailRow>
            </div>
          </section>

          <section className={panelClass}>
            <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--kifaru-accent)]">
              {isAdmin ? "Admin notes" : "Host notes"}
            </p>
            <p className="mb-3 text-xs text-[var(--kifaru-body)]">
              {isAdmin ? "Operational notes for follow-up, payment, and guest handling" : "Internal notes only you can see"}
            </p>
            <textarea
              className="min-h-24 w-full resize-y rounded-lg border border-black/10 bg-white/80 px-3.5 py-3 text-sm text-[var(--kifaru-primary)] outline-none placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)]"
              placeholder={isAdmin ? "Add admin notes, follow-up tasks, or payment context." : "No notes yet. Click to add."}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <p className="mt-2 text-[11.5px] text-[var(--kifaru-body)]">Notes save automatically as you type.</p>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className={panelClass}>
            <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--kifaru-accent)]">Guest</p>
            <h3 className="mb-5 font-serif text-xl font-medium text-[var(--kifaru-primary)]">{booking.full_name}</h3>
            <div className="flex flex-col">
              <DetailRow label="Email"><span className="text-[var(--kifaru-accent)]">{booking.email}</span></DetailRow>
              <DetailRow label="Phone"><span className="text-[var(--kifaru-accent)]">{booking.phone}</span></DetailRow>
              <DetailRow label="Guests">
                {booking.number_of_adults} adult{booking.number_of_adults === 1 ? "" : "s"}
                {booking.number_of_children > 0 ? `, ${booking.number_of_children} child${booking.number_of_children === 1 ? "" : "ren"}` : ""}
              </DetailRow>
              <DetailRow label="Type">{GUEST_TYPE_LABEL[booking.guest_type] || booking.guest_type}</DetailRow>
              {extras.length > 0 && <DetailRow label="Extras">{extras.join(" - ")}</DetailRow>}
              <DetailRow label="About" block>{booking.special_requests ? booking.special_requests : "No special requests noted."}</DetailRow>
            </div>
          </section>

          <section className={panelClass}>
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--kifaru-accent)]">Actions</p>
            {showPayment && <button className={`${actionClass} mt-0 border-0 bg-[var(--kifaru-primary)] font-semibold text-white`}>{isAdmin ? "Record full payment" : "Pay in full"}</button>}
            {showCancel && <button className={`${actionClass} mt-0 border-[color:color-mix(in_srgb,var(--kifaru-danger)_35%,transparent)] text-[var(--kifaru-danger)]`}>{isAdmin ? "Cancel booking" : "Cancel booking"}</button>}
            {!showPayment && !showCancel && <button className={`${actionClass} mt-0 border-0 bg-[var(--kifaru-primary)] font-semibold text-white`}>{isAdmin ? "Review booking" : "View stay details"}</button>}
            <p className="mt-2 text-[11.5px] text-[var(--kifaru-body)]">
              {showPayment && (isAdmin ? "Payment is still due. Confirm payment status before marking this booking complete." : "Pay the full booking amount to confirm this stay.")}
              {showCancel && "This booking is paid and the stay date has not passed, so it can still be cancelled."}
              {!showPayment && !showCancel && (isAdmin ? "Use the guest details and notes to coordinate stay follow-up." : "This booking is either past, completed, cancelled, or paid in full.")}
            </p>
            {isAdmin ? (
              <>
                <button className={actionClass}>Contact guest</button>
                <button className={actionClass}>Update booking status</button>
                <button className={actionClass}>Assign follow-up</button>
              </>
            ) : (
              <button className={actionClass}>Contact support</button>
            )}
            {showReceipt && <button className={actionClass}>Download receipt</button>}
          </section>
        </div>
      </div>
    </main>
  );
}
