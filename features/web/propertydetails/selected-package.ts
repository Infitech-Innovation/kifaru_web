"use client";

import { useSyncExternalStore } from "react";
import type { PricingOption } from "@/types/property.types";

const selections = new Map<string, string>();
const selectionEvent = "booking-package-changed";

export function saveBookingPackage(slug: string, option: PricingOption, index: number) {
  const selection = option.id != null ? `id:${option.id}` : `index:${index}`;
  selections.set(slug, selection);
  try {
    sessionStorage.setItem(`booking-package:${slug}`, selection);
  } catch {
    // Keep navigation working when browser storage is unavailable.
  }
  window.dispatchEvent(new Event(selectionEvent));
}

function subscribe(listener: () => void) {
  window.addEventListener(selectionEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(selectionEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useBookingPackage(slug: string) {
  return useSyncExternalStore<string | null | undefined>(subscribe, () => {
    try {
      return sessionStorage.getItem(`booking-package:${slug}`) ?? selections.get(slug) ?? null;
    } catch {
      return selections.get(slug) ?? null;
    }
  }, () => undefined);
}
