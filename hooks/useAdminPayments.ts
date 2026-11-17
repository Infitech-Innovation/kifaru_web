import { useQuery } from "@tanstack/react-query";
import { paymentApi } from "@/services/booking.endpoints";
import type { PaginatedPayments, Payment } from "@/types/payment.types";

export function useAdminPayments(page: number) {
  return useQuery<PaginatedPayments<Payment>>({
    queryKey: ["admin", "payments", page],
    queryFn: ({ signal }) => paymentApi.getAll(page, signal),
    staleTime: 60_000,
    retry: 1,
  });
}
