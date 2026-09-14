import type { Payment, PaymentMethod, PaymentStatus } from "./payment.types";

export type Density = "comfortable" | "compact";

export type AdminTransaction = Payment & {
  booking_reference: string;
  guest_name: string;
  property_name: string;
};

export type TransactionStatusFilter = PaymentStatus | "all";
export type TransactionMethodFilter = PaymentMethod | "all";
