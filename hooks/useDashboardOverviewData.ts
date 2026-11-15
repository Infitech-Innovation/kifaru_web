import { useQuery } from "@tanstack/react-query";
import { getAdminUsers } from "@/services/auth.endpoint";
import { reportsApi } from "@/services/reports.endpoints";

export function useDashboardOverviewData() {
  const dashboard = useQuery({
    queryKey: ["reports", "dashboard"],
    queryFn: ({ signal }) => reportsApi.getDashboard(signal),
    staleTime: 60_000,
    retry: 1,
  });
  const bookings = useQuery({
    queryKey: ["reports", "bookings"],
    queryFn: ({ signal }) => reportsApi.getBookingsReport(signal),
    staleTime: 60_000,
    retry: 1,
  });
  const properties = useQuery({
    queryKey: ["reports", "properties"],
    queryFn: ({ signal }) => reportsApi.getPropertiesReport(signal),
    staleTime: 60_000,
    retry: 1,
  });
  const payments = useQuery({
    queryKey: ["reports", "payments"],
    queryFn: ({ signal }) => reportsApi.getPaymentsReport(signal),
    staleTime: 60_000,
    retry: 1,
  });
  const guests = useQuery({
    queryKey: ["admin", "guests", "count"],
    queryFn: async ({ signal }) => {
      const response = await getAdminUsers({ role: "guest" }, signal);
      return response.count ?? response.results?.length ?? 0;
    },
    staleTime: 60_000,
    retry: 1,
  });

  return { dashboard, bookings, properties, payments, guests };
}
