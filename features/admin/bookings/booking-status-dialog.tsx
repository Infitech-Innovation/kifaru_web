"use client";

import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Check, CircleCheck, CircleX, Loader2 } from "lucide-react";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { STATUS_META, type Booking } from "@/data/bookings";
import { useUpdateAdminBookingStatus } from "@/hooks/useAdminBookings";
import type { AdminBookingStatus } from "@/types/booking.types";
import "./booking-status-dialog.css";

const options = [
  { value: "confirmed", label: "Approve stay", description: "Approve the booking and confirm the guest's stay.", icon: CircleCheck },
  { value: "cancelled", label: "Cancelled", description: "The booking will no longer go ahead.", icon: CircleX },
] as const;

function errorMessage(error: unknown) {
  const fallback = "We couldn't update this booking. Please try again.";
  if (!isAxiosError(error)) return fallback;
  const data = error.response?.data;
  if (!data || typeof data !== "object") return fallback;
  for (const field of ["status", "detail", "error", "message", "non_field_errors"]) {
    const value = data[field];
    if (typeof value === "string") return value;
    if (Array.isArray(value) && typeof value[0] === "string") return value.join(" ");
  }
  return fallback;
}

export default function BookingStatusDialog({ booking, onClose, initialStatus = null }: { booking: Booking; onClose: () => void; initialStatus?: AdminBookingStatus | null }) {
  const [selected, setSelected] = useState<AdminBookingStatus | null>(initialStatus);
  const update = useUpdateAdminBookingStatus();
  const submitting = useRef(false);
  const isCancellation = selected === "cancelled";
  const changed = selected !== null && selected !== booking.status;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !changed || update.isPending || submitting.current) return;
    submitting.current = true;
    try {
      await update.mutateAsync({ id: booking.id, status: selected });
      toast.success(selected === "confirmed" ? "Stay approved" : "Booking cancelled", { description: booking.booking_reference });
    } catch {
      // Keep the selection and display the mutation error so the admin can retry.
    } finally {
      submitting.current = false;
    }
  }

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open, details) => {
      if (open) return;
      if (details.reason !== "close-press" || update.isPending || submitting.current) {
        details.cancel();
        return;
      }
      onClose();
    }}>
      <DialogContent showCloseButton={!update.isPending} className="booking-status-dialog max-h-[calc(100dvh-2rem)] gap-3 overflow-y-auto rounded-2xl bg-[var(--kifaru-surface)] p-5 text-[13px] leading-5 text-[var(--kifaru-primary)] sm:max-w-[560px] sm:p-6">
        <DialogHeader className="gap-1 pr-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--kifaru-accent)]">Booking management</p>
          <DialogTitle className="font-serif font-medium">Update booking status</DialogTitle>
          <DialogDescription className="text-xs leading-5 text-[var(--kifaru-body)]">Choose the outcome for this booking.</DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-black/10 bg-white/70 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-[var(--kifaru-body)]">{booking.booking_reference}</span>
            <span className="rounded-full bg-[var(--kifaru-chip)] px-2.5 py-1 text-xs">{STATUS_META[booking.status].label}</span>
          </div>
          <p className="mt-1.5 break-words text-[13px] font-medium">{booking.property_name}</p>
          <p className="break-words text-xs text-[var(--kifaru-body)]">{booking.full_name || "Guest"}</p>
        </div>

        <form onSubmit={save} className="space-y-3" aria-busy={update.isPending}>
          <fieldset disabled={update.isPending} className="space-y-2">
            <legend className="mb-2 text-[13px] font-medium">New status</legend>
            {options.map(({ value, label, description, icon: Icon }) => {
              const active = selected === value;
              const current = booking.status === value;
              return (
                <label key={value} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-[var(--kifaru-accent)] ${current ? "cursor-not-allowed opacity-50" : "hover:bg-white"} ${active ? value === "cancelled" ? "border-red-300 bg-red-50" : "border-[#3f4a3c] bg-[#faf8f5]" : "border-black/10 bg-white/60"}`}>
                  <input type="radio" name="booking-status" value={value} checked={active} disabled={current} onChange={() => { setSelected(value); update.reset(); }} className="sr-only" />
                  <Icon size={20} className={`shrink-0 ${active ? value === "cancelled" ? "text-red-700" : "text-[#3f4a3c]" : "text-[var(--kifaru-body)]"}`} aria-hidden="true" />
                  <span className="min-w-0 flex-1"><span className="block text-[13px] font-semibold">{label}{current && <span className="ml-2 text-xs font-normal">Current</span>}</span><span className="mt-0.5 block text-xs leading-4 text-[var(--kifaru-body)]">{description}</span></span>
                  <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${active ? "border-[var(--kifaru-primary)] bg-[var(--kifaru-primary)] text-white" : "border-black/20"}`} aria-hidden="true">{active && <Check size={12} />}</span>
                </label>
              );
            })}
          </fieldset>

          {selected && <div className={`flex items-start gap-2 rounded-lg p-3 text-xs leading-relaxed ${isCancellation ? "bg-red-50 text-red-800" : "bg-[#faf8f5] text-[#1c1c1c]"}`}>
            <ArrowRight size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>{STATUS_META[booking.status].label} → {STATUS_META[selected].label}. {isCancellation ? "This marks the booking as cancelled. Payments and refunds are handled separately." : "This approves the booking and confirms the guest's upcoming stay. Payment status stays the same."}</p>
          </div>}

          {update.isError && <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-800"><AlertCircle size={16} className="shrink-0" aria-hidden="true" /><p>{errorMessage(update.error)}</p></div>}

          <div className="flex flex-col-reverse gap-2 border-t border-black/10 pt-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" className="text-[13px]" disabled={update.isPending} onClick={onClose}>Keep current status</Button>
            <Button type="submit" disabled={!changed || update.isPending} className={`text-[13px] ${isCancellation ? "bg-red-700 text-white hover:bg-red-800" : "bg-[var(--kifaru-primary)] text-white hover:bg-[var(--kifaru-primary)]/90"}`}>
              {update.isPending ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" />Saving status...</> : "Save status"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
