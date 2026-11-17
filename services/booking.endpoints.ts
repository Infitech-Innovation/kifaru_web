import type {
  Booking,
  BookingPaginatedResponse,
  BookingPayload,
  BookingPriceQuery,
  BookingPriceResponse,
  BookingResponse,
} from "@/types/booking.types";
import type {
  InitializePaymentPayload,
  InitializePaymentResponse,
  PaginatedPayments,
  Payment,
} from "@/types/payment.types";
import { api } from "@/lib/axios";
const BOOKINGS = "/bookings";
const ADMIN_BOOKINGS = "/admin/bookings";
const MY_BOOKINGS = "/bookings/my-bookings";
const CALCULATE_PRICE = "/bookings/calculate-price";

export const bookingApi = {
  // PRICE CALCULATION (GET)
  calculatePrice: async (
    params: BookingPriceQuery,
    signal?: AbortSignal,
  ): Promise<BookingPriceResponse> => {
    const response = await api.get<BookingPriceResponse>(
      `${CALCULATE_PRICE}/`,
      { params, signal },
    );
    return response.data;
  },

  // BOOKINGS CRUD
  create: async (data: BookingPayload): Promise<BookingResponse> => {
    const response = await api.post<BookingResponse>(`${BOOKINGS}/`, data);
    return response.data;
  },

  getAll: async (signal?: AbortSignal): Promise<Booking[]> => {
    const response = await api.get<BookingPaginatedResponse<Booking>>(
      `${BOOKINGS}/`,
      { signal },
    );
    return response.data.results;
  },

  getAdminAll: async (signal?: AbortSignal): Promise<Booking[]> => {
    const response = await api.get<BookingPaginatedResponse<Booking>>(
      `${ADMIN_BOOKINGS}/`,
      { signal },
    );
    return response.data.results;
  },

  getById: async (id: number): Promise<Booking> => {
    const response = await api.get<Booking>(`${BOOKINGS}/${id}/`);
    return response.data;
  },

  replace: async (
    id: number,
    payload: BookingPayload,
  ): Promise<Booking> => {
    const response = await api.put<Booking>(`${BOOKINGS}/${id}/`, payload);
    return response.data;
  },

  update: async (
    id: number,
    payload: Partial<BookingPayload>,
  ): Promise<Booking> => {
    const response = await api.patch<Booking>(`${BOOKINGS}/${id}/`, payload);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`${BOOKINGS}/${id}/`);
  },

  cancel: async (id: number): Promise<void> => {
    await api.post(`${BOOKINGS}/${id}/cancel/`);
  },

  myBookings: async (): Promise<Booking[]> => {
    const response = await api.get<BookingPaginatedResponse<Booking>>(
      `${MY_BOOKINGS}/`,
    );
    return response.data.results;
  },
};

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

  getById: async (id: number): Promise<Payment> => {
    const response = await api.get<Payment>(`/payments/${id}/`);
    return response.data;
  },

  update: async (
    id: number,
    payload: Partial<Omit<Payment, "id">>,
  ): Promise<Payment> => {
    const response = await api.patch<Payment>(`/payments/${id}/`, payload);
    return response.data;
  },

  getForBooking: async (bookingId: number): Promise<Payment> => {
    const response = await api.get<Payment>(`/payments/booking/${bookingId}/`);
    return response.data;
  },

  record: async (payload: Record<string, unknown>): Promise<Payment> => {
    const response = await api.post<Payment>("/payments/record/", payload);
    return response.data;
  },
};
