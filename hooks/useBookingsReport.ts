"use client";

import { useQuery } from "@tanstack/react-query";
import { reportsApi } from "@/services/reports.endpoints";

export function useBookingsReport() {
  return useQuery({
    queryKey: ["reports", "bookings"],
    queryFn: ({ signal }) => reportsApi.getBookingsReport(signal),
    staleTime: 60_000,
    retry: 1,
  });
}
