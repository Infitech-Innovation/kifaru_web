"use client";

import { useGetProfile } from "@/hooks/useAuth";
import { useProfileBookings } from "@/hooks/useProfileBookings";

// Always use my-bookings, including for admins and staff visiting their profile.
export function usePersonalBookings() {
  const profile = useGetProfile();
  const bookings = useProfileBookings(profile.data?.id, !profile.isError);
  return {
    data: !profile.isError ? bookings.data : undefined,
    isPending: profile.isPending || bookings.isPending,
    isError: profile.isError || bookings.isError,
    isFetching: profile.isFetching || bookings.isFetching,
    refetch: () => profile.isError ? profile.refetch() : bookings.refetch(),
  };
}
