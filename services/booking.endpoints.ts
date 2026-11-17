import type {
  Booking,
  AdminBookingStatus,
  BookingDetails,
  BookingStatusUpdatePayload,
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
    const bookings: Booking[] = [];
    const visited = new Set<string>();
    let params: URLSearchParams | undefined;
    while (true) {
      const pageKey = params?.toString() ?? "";
      if (visited.has(pageKey)) throw new Error("The bookings API returned a repeated page.");
      visited.add(pageKey);
      const { data } = await api.get<BookingPaginatedResponse<Booking>>(
        `${BOOKINGS}/`, { signal, params },
      );
      bookings.push(...data.results);
      if (!data.next) return bookings;
      // Follow pagination parameters while keeping requests on our configured API.
      params = new URL(data.next, "https://pagination.local").searchParams;
    }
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

  updateStatus: async (id: number, status: AdminBookingStatus): Promise<Booking> => {
    if (status !== "confirmed" && status !== "cancelled") {
      throw new Error("Choose Approve stay or Cancelled.");
    }
    // PUT requires the existing writable fields, which the admin list may omit.
    const { data: booking } = await api.get<BookingDetails>(`${BOOKINGS}/${id}/`);
    const payload: BookingStatusUpdatePayload = {
      property: booking.property,
      full_name: booking.full_name,
      email: booking.email,
      phone: booking.phone,
      id_passport_number: booking.id_passport_number,
      accommodation_type: booking.accommodation_type,
      guest_type: booking.guest_type,
      check_in: booking.check_in,
      check_out: booking.check_out,
      number_of_guests: booking.number_of_guests,
      number_of_adults: booking.number_of_adults,
      number_of_children: booking.number_of_children,
      dog_included: booking.dog_included,
      jacuzzi_reservation: booking.jacuzzi_reservation,
      special_requests: booking.special_requests,
      status,
    };
    const { data } = await api.put<Booking>(`${BOOKINGS}/${id}/`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`${BOOKINGS}/${id}/`);
  },

  cancel: async (id: number): Promise<void> => {
    await api.post(`${BOOKINGS}/${id}/cancel/`);
  },

  myBookings: async (signal?: AbortSignal): Promise<Booking[]> => {
    const bookings: Booking[] = [];
    let params: URLSearchParams | undefined;
    const visited = new Set<string>();
    while (true) {
      const pageKey = params?.toString() ?? "";
      if (visited.has(pageKey)) throw new Error("The bookings API returned a repeated page.");
      visited.add(pageKey);
      const { data } = await api.get<BookingPaginatedResponse<Booking> | Booking[]>(`${MY_BOOKINGS}/`, { signal, params });
      if (Array.isArray(data)) return [...bookings, ...data];
      bookings.push(...data.results);
      if (!data.next) return bookings;
      params = new URL(data.next, "https://pagination.local").searchParams;
    }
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
