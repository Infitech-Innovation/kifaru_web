import type {
  InitializePaymentPayload,
  InitializePaymentResponse,
  PaginatedPayments,
  Payment,
  PaymentRecord,
  PaymentRecordPayload,
  PaymentUpdatePayload,
  BookingPayment,
} from "@/types/payment.types";
import { api } from "@/lib/axios";

// Payment Api
export const paymentApi = {
  // This route is retained for the existing checkout flow; it is not in the supplied API route list.
  initialize: async (
    payload: InitializePaymentPayload,
  ): Promise<InitializePaymentResponse> => {
    const { data } = await api.post("/payments/initialize/", payload);
    return data;
  },

  // Admin payment list and payment operations
  getAll: async (
    page = 1,
    signal?: AbortSignal,
  ): Promise<PaginatedPayments<Payment>> => {
    const response = await api.get<PaginatedPayments<Payment>>(
      "/admin/payments/",
      { params: { page }, signal },
    );
    return response.data;
  },

  getById: async (id: number | string, signal?: AbortSignal): Promise<PaymentRecord> => {
    const response = await api.get<PaymentRecord>(`/payments/${encodeURIComponent(id)}/`, { signal });
    return response.data;
  },

  update: async (
    id: number | string,
    payload: PaymentUpdatePayload,
  ): Promise<PaymentRecord> => {
    const response = await api.patch<PaymentRecord>(`/payments/${encodeURIComponent(id)}/`, payload);
    return response.data;
  },

  getForBooking: async (bookingId: number | string, signal?: AbortSignal): Promise<BookingPayment> => {
    const response = await api.get<BookingPayment>(`/payments/booking/${encodeURIComponent(bookingId)}/`, { signal });
    return response.data;
  },

  record: async (payload: PaymentRecordPayload): Promise<PaymentRecord> => {
    const response = await api.post<PaymentRecord>("/payments/record/", payload);
    return response.data;
  },
};
