"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, Users } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useBookingReceipt } from "./booking-receipt";

export default function BookingSuccess({ slug }: { slug: string }) {
  const receipt = useBookingReceipt(slug);
  const propertyHref = `/property/${encodeURIComponent(slug)}`;

  if (receipt === undefined) return <LoadingSkeleton label="Loading booking confirmation" variant="form" />;

  if (!receipt) {
    return <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center gap-5 px-4 py-16 text-center"><h1 className="font-serif text-3xl">No recent booking found</h1><p className="text-muted-foreground">Return to the property to make a booking.</p><Link href={propertyHref} className="rounded-md bg-primary px-5 py-3 text-primary-foreground">Back to property</Link></main>;
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[var(--kifaru-surface)] px-4 py-12 sm:px-6 sm:py-20">
      <section className="w-full max-w-3xl overflow-hidden rounded-2xl border border-black/8 bg-card shadow-[0_20px_70px_-35px_rgba(40,35,25,0.2)]" aria-labelledby="booking-success-title">
        <div className="h-1 bg-[var(--kifaru-accent)]" />
        <header className="px-6 pb-9 pt-10 text-center sm:px-12 sm:pb-11 sm:pt-12">
          <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full border border-[var(--kifaru-nature)]/15 bg-[var(--kifaru-nature)]/8"><Check className="h-7 w-7 text-[var(--kifaru-nature)]" strokeWidth={1.5} aria-hidden="true" /></div>
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-[var(--kifaru-body)]">Thank you for choosing Kifaru</p>
          <h1 id="booking-success-title" className="font-serif text-4xl font-normal tracking-tight text-foreground sm:text-5xl">Booking successful</h1>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground" role="status">Your booking has been created successfully.<br className="hidden sm:block" /> We look forward to welcoming you.</p>
        </header>
        <div className="mx-6 rounded-xl border border-border bg-[var(--kifaru-surface)] p-5 sm:mx-10 sm:p-7">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
            <div className="min-w-0"><p className="mb-2 text-xs uppercase tracking-[0.15em] text-muted-foreground">Your upcoming stay</p><h2 className="font-serif text-2xl font-normal leading-tight text-foreground sm:text-3xl">{receipt.propertyName}</h2></div>
            <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-sm text-[var(--kifaru-body)]"><Users className="h-4 w-4" aria-hidden="true" />{receipt.guests} {receipt.guests === 1 ? "guest" : "guests"}</span>
          </div>
          <dl className="grid grid-cols-1 gap-5 pt-6 min-[400px]:grid-cols-2 sm:gap-8">
            <div><dt className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted-foreground"><CalendarDays className="h-4 w-4" aria-hidden="true" />Check-in</dt><dd className="mt-3 font-serif text-xl text-foreground sm:text-2xl"><time dateTime={receipt.checkIn}>{format(parseISO(receipt.checkIn), "dd MMM yyyy")}</time></dd><dd className="mt-1 text-sm text-muted-foreground">{format(parseISO(receipt.checkIn), "EEEE")}</dd></div>
            <div><dt className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted-foreground"><CalendarDays className="h-4 w-4" aria-hidden="true" />Check-out</dt><dd className="mt-3 font-serif text-xl text-foreground sm:text-2xl"><time dateTime={receipt.checkOut}>{format(parseISO(receipt.checkOut), "dd MMM yyyy")}</time></dd><dd className="mt-1 text-sm text-muted-foreground">{format(parseISO(receipt.checkOut), "EEEE")}</dd></div>
          </dl>
        </div>
        <div className="flex flex-col items-center gap-5 px-6 py-8 sm:py-10">
          <Link href={propertyHref} className="inline-flex w-full items-center justify-center gap-3 rounded-md bg-primary px-7 py-3.5 text-sm text-primary-foreground transition hover:bg-primary/85 sm:w-auto">Back to property<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          <Link href="/property" className="text-sm text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline">Explore more properties</Link>
        </div>
      </section>
    </main>
  );
}
