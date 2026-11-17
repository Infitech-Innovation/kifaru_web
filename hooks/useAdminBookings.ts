import { useQuery } from "@tanstack/react-query";
import { bookingApi } from "@/services/booking.endpoints";
import type { Booking } from "@/types/booking.types";

export function useAdminBookings() {
  return useQuery<Booking[]>({
    queryKey: ["admin", "bookings"],
    queryFn: ({ signal }) => bookingApi.getAdminAll(signal),
    staleTime: 60_000,
    retry: 1,
  });
}
