"use client";

import { useMemo, useSyncExternalStore } from "react";
import { z } from "zod";

const receiptSchema = z.object({
  id: z.number().int().positive(),
  slug: z.string().min(1),
  propertyName: z.string(),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  guests: z.number().int().positive(),
});

export type BookingReceipt = z.infer<typeof receiptSchema>;
const receipts = new Map<string, string>();
const receiptEvent = "booking-receipt-changed";

export function saveBookingReceipt(receipt: BookingReceipt) {
  const value = JSON.stringify(receiptSchema.parse(receipt));
  receipts.set(receipt.slug, value);
  try { sessionStorage.setItem(`booking-receipt:${receipt.slug}`, value); } catch { /* Retain the receipt in memory if storage is unavailable. */ }
  window.dispatchEvent(new Event(receiptEvent));
}

function subscribe(listener: () => void) {
  window.addEventListener(receiptEvent, listener);
  window.addEventListener("storage", listener);
  return () => { window.removeEventListener(receiptEvent, listener); window.removeEventListener("storage", listener); };
}

export function useBookingReceipt(slug: string) {
  const value = useSyncExternalStore<string | null | undefined>(subscribe, () => {
    try { return sessionStorage.getItem(`booking-receipt:${slug}`) ?? receipts.get(slug) ?? null; }
    catch { return receipts.get(slug) ?? null; }
  }, () => undefined);
  return useMemo(() => {
    if (value === undefined) return undefined;
    if (!value) return null;
    try {
      const result = receiptSchema.safeParse(JSON.parse(value));
      return result.success && result.data.slug === slug ? result.data : null;
    } catch { return null; }
  }, [value, slug]);
}
