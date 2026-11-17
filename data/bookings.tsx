import type { BookingStatus } from "@/types/booking.types";
import type { PaymentStatus } from "@/types/payment.types";

export type AccommodationDisplayType = "villa" | "cottage" | "lodge" | "apartment" | "suite";
export type BookingTabKey = "all" | BookingStatus;

export type Booking = {
  id: number;
  booking_reference: string;
  property_name: string;
  property_location: string;
  accommodation_type: AccommodationDisplayType;
  check_in: string;
  check_out: string;
  total_days: number;
  total_amount: string;
  status: BookingStatus;
  payment_status: PaymentStatus | null;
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
};

export const BOOKINGS: Booking[] = [
  {
    id: 1,
    booking_reference: "KFR-22581",
    property_name: "Whispering Palms Villa",
    property_location: "Diani Beach",
    accommodation_type: "villa",
    check_in: "2026-07-22",
    check_out: "2026-07-26",
    total_days: 4,
    total_amount: "84000",
    status: "confirmed",
    payment_status: "completed",
    guest_type: "returning",
    stay_type: "full_board",
    number_of_guests: 3,
    number_of_adults: 2,
    number_of_children: 1,
    full_name: "Amara Otieno",
    email: "amara.otieno@example.com",
    phone: "+254 712 445 908",
    id_passport_number: "31882940",
    dog_included: false,
    jacuzzi_reservation: true,
    special_requests: "Celebrating an anniversary. Late check-out if possible.",
    created_at: "2026-07-15T09:12:00Z",
  },
  {
    id: 2,
    booking_reference: "KFR-22609",
    property_name: "Baobab Ridge Cottage",
    property_location: "Watamu",
    accommodation_type: "cottage",
    check_in: "2026-07-25",
    check_out: "2026-07-27",
    total_days: 2,
    total_amount: "36000",
    status: "pending",
    payment_status: "pending",
    guest_type: "first_time",
    stay_type: "bed_breakfast",
    number_of_guests: 2,
    number_of_adults: 2,
    number_of_children: 0,
    full_name: "Amara Otieno",
    email: "amara.otieno@example.com",
    phone: "+254 712 445 908",
    id_passport_number: "31882940",
    dog_included: true,
    jacuzzi_reservation: false,
    special_requests: "Travelling with a small dog, ground-floor unit preferred.",
    created_at: "2026-07-18T14:40:00Z",
  },
  {
    id: 3,
    booking_reference: "KFR-21894",
    property_name: "Tsavo Rock Lodge",
    property_location: "Tsavo East",
    accommodation_type: "lodge",
    check_in: "2026-08-02",
    check_out: "2026-08-05",
    total_days: 3,
    total_amount: "129000",
    status: "confirmed",
    payment_status: "pending",
    guest_type: "returning",
    stay_type: "full_board",
    number_of_guests: 5,
    number_of_adults: 4,
    number_of_children: 1,
    full_name: "Amara Otieno",
    email: "amara.otieno@example.com",
    phone: "+254 712 445 908",
    id_passport_number: "31882940",
    dog_included: false,
    jacuzzi_reservation: false,
    special_requests: "Extended family trip. Two rooms with a connecting door if available.",
    created_at: "2026-07-10T11:02:00Z",
  },
  {
    id: 4,
    booking_reference: "KFR-20115",
    property_name: "Nyali Reef House",
    property_location: "Mombasa",
    accommodation_type: "apartment",
    check_in: "2026-06-10",
    check_out: "2026-06-13",
    total_days: 3,
    total_amount: "51000",
    status: "completed",
    payment_status: "completed",
    guest_type: "returning",
    stay_type: "room_only",
    number_of_guests: 2,
    number_of_adults: 2,
    number_of_children: 0,
    full_name: "Amara Otieno",
    email: "amara.otieno@example.com",
    phone: "+254 712 445 908",
    id_passport_number: "31882940",
    dog_included: false,
    jacuzzi_reservation: false,
    special_requests: "",
    created_at: "2026-05-28T08:30:00Z",
  },
  {
    id: 5,
    booking_reference: "KFR-19740",
    property_name: "Shela Dhow Suite",
    property_location: "Lamu",
    accommodation_type: "suite",
    check_in: "2026-05-01",
    check_out: "2026-05-04",
    total_days: 3,
    total_amount: "67500",
    status: "cancelled",
    payment_status: "failed",
    guest_type: "first_time",
    stay_type: "bed_breakfast",
    number_of_guests: 2,
    number_of_adults: 2,
    number_of_children: 0,
    full_name: "Amara Otieno",
    email: "amara.otieno@example.com",
    phone: "+254 712 445 908",
    id_passport_number: "31882940",
    dog_included: false,
    jacuzzi_reservation: false,
    special_requests: "Requested a quiet room away from the dhow dock. Cancelled before confirmation.",
    created_at: "2026-04-20T16:05:00Z",
  },
];

export const TABS: { key: BookingTabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export const STATUS_META: Record<BookingStatus, { label: string; dot: string }> = {
  pending: { label: "Pending approval", dot: "#C9974A" },
  confirmed: { label: "Confirmed", dot: "#5C8B76" },
  completed: { label: "Completed", dot: "#7C8B99" },
  cancelled: { label: "Cancelled", dot: "#B5573A" },
};

export const PAYMENT_META: Record<PaymentStatus, { label: string }> = {
  completed: { label: "Paid" },
  pending: { label: "Payment due" },
  failed: { label: "Payment failed" },
};

export const TYPE_GLYPH: Record<AccommodationDisplayType, AccommodationDisplayType> = {
  villa: "villa",
  cottage: "cottage",
  lodge: "lodge",
  apartment: "apartment",
  suite: "suite",
};
