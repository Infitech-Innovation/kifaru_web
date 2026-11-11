"use client";

import { useQuery } from "@tanstack/react-query";
import { bookingApi } from "@/services/booking.endpoints";
import type { BookingPriceQuery } from "@/types/booking.types";

export function useCalculateBookingPrice(params: BookingPriceQuery | undefined) {
  return useQuery({
    queryKey: ["booking-price", params ?? null],
    queryFn: async ({ signal }) => {
      if (!params) throw new Error("Booking details are incomplete.");
      const price = await bookingApi.calculatePrice(params, signal);
      if (price.total_amount == null || String(price.total_amount).trim() === "" || !Number.isFinite(Number(price.total_amount)) || Number(price.total_amount) < 0 || price.total_nights <= 0) {
        throw new Error("The server returned an invalid price.");
      }
      return price;
    },
    enabled: params !== undefined,
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}
