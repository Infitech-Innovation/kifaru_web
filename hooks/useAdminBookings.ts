import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bookingApi } from "@/services/booking.endpoints";
import type { AdminBookingStatus, Booking } from "@/types/booking.types";
import { PROPERTY_BOOKING } from "@/hooks/useProperty";

const adminBookingsKey = ["admin", "bookings"] as const;

export function useAdminBookings({ refetchInterval }: { refetchInterval?: number } = {}) {
  return useQuery<Booking[]>({
    queryKey: adminBookingsKey,
    queryFn: ({ signal }) => bookingApi.getAdminAll(signal),
    staleTime: 60_000,
    refetchInterval,
    retry: 1,
  });
}

export function useUpdateAdminBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: AdminBookingStatus }) => bookingApi.updateStatus(id, status),
    retry: false,
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData<Booking[]>(adminBookingsKey, (bookings) =>
        bookings?.map((booking) => booking.id === id ? { ...booking, ...updated } : booking),
      );
      void queryClient.invalidateQueries({ queryKey: adminBookingsKey });
      void queryClient.invalidateQueries({ queryKey: ["admin", "booking", id] });
      void queryClient.invalidateQueries({ queryKey: [PROPERTY_BOOKING] });
      void queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
}
