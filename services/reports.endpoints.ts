import type {
  BookingsData,
  DashboardResponse,
  PaymentsData,
  PropertyData,
} from "@/types/common.types";
import { api } from "@/lib/axios";

const REPORTS = "/reports";

export const reportsApi = {
  // --- GET Dashboard ---
  getDashboard: async (signal?: AbortSignal): Promise<DashboardResponse> => {
    const { data } = await api.get<DashboardResponse>(`${REPORTS}/dashboard/`, { signal });
    return data;
  },

  // --- GET Properties Report ---
  getPropertiesReport: async (signal?: AbortSignal): Promise<PropertyData> => {
    const { data } = await api.get<PropertyData>(`${REPORTS}/properties/`, { signal });
    return data;
  },

  // --- GET Bookings Report ---
  getBookingsReport: async (signal?: AbortSignal): Promise<BookingsData> => {
    const { data } = await api.get<BookingsData>(`${REPORTS}/bookings/`, { signal });
    return data;
  },

  // --- GET Payments Report ---
  getPaymentsReport: async (signal?: AbortSignal): Promise<PaymentsData> => {
    const { data } = await api.get<PaymentsData>(`${REPORTS}/payments/`, { signal });
    return data;
  },
};
