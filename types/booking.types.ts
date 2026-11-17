import type { AccommodationType } from "./category.types";
import type { PaginatedResponse } from "./common.types";

// Payload used when CREATING a booking
export interface BookingPayload {
  property: number;
  accommodation_type: AccommodationType;
  check_in: string;
  check_out: string;
  number_of_guests: number;
  number_of_adults: number;
  number_of_children: number;
  full_name: string;
  email: string;
  phone: string;
  id_passport_number: string;
  dog_included: boolean;
  jacuzzi_reservation: boolean;
  special_requests?: string;
  promo_code?: string;
}

// Query params for PRICE CALCULATION (GET)

export interface BookingPriceQuery {
  property: number;
  check_in: string;
  check_out: string;
  accommodation_type: AccommodationType;
  number_of_guests?: number;
  phone: string;
}

// Response from /bookings/calculate-price/

export interface BookingPriceResponse {
  guest_type: string;
  price_per_night: string;
  weekly_price: string;
  total_nights: number;
  total_amount: string;
  includes_breakfast: boolean;
  includes_fullboard: boolean;
  property_name: string;
  accommodation_type: AccommodationType;
}

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type AdminBookingStatus = Extract<BookingStatus, "confirmed" | "cancelled">;
export type BookingStatusUpdatePayload = Omit<BookingPayload, "promo_code"> & {
  guest_type: string;
  status: AdminBookingStatus;
};

export interface Booking {
  id: number;
  booking_reference: string;
  property_name: string;
  property_location: string;
  property_image: string;
  check_in: string;
  check_out: string;
  total_days: number;
  total_amount: string;
  status: BookingStatus;
  payment_status?: string | null;
  accommodation_type?: AccommodationType;
  guest_type: string;
  stay_type: string;
  number_of_guests?: number;
  number_of_adults?: number;
  number_of_children?: number;
  full_name?: string;
  email?: string;
  phone?: string;
  id_passport_number?: string;
  dog_included?: boolean;
  jacuzzi_reservation?: boolean;
  special_requests?: string;
  created_at: string;
}

export interface BookingResponse extends BookingPayload {
  id: number;
}

export type BookingDetails = Booking & BookingPayload;

//booking response
export type BookingPaginatedResponse<T> = PaginatedResponse<T>;

//property booking dates
export interface BookingEvent {
  type: "booking" | "maintenance" | string;
  id: number;
  start_date: string | null;
  end_date: string | null;
  title: string;
  status: "confirmed" | "pending" | string;
  booking_reference: string;
  guest_name: string;
  reason?: string;
}

export interface PropertyBookingsResponse {
  property_id: number;
  property_name: string;
  start_date: string | null;
  end_date: string | null;
  events: BookingEvent[];
}
