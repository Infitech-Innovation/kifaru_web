"use client";

import { useQuery } from "@tanstack/react-query";
import { bookingApi } from "@/services/booking.endpoints";

export function useProfileBookings(userId?: number, enabled = true) {
  return useQuery({
    queryKey: ["my-bookings", userId],
    queryFn: ({ signal }) => bookingApi.myBookings(signal),
    enabled: userId !== undefined && enabled,
    staleTime: 30_000,
    retry: 1,
  });
}
