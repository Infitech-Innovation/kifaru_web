import type { PaginatedResponse } from "./common.types";

// Payload to Initialize Payment

export interface InitializePaymentPayload {
  booking_id: number;
}

export interface InitializePaymentResponse {
  message: string;
  payment_id: number;
  authorization_url: string;
  reference: string;
  access_code: string;
}

export type PaymentStatus = "completed" | "pending" | "failed";
export type PaymentMethod = "card" | "mpesa";

export interface Payment {
  id: number;
  booking: number;
  payment_method: PaymentMethod;
  amount: string;
  currency: string;
  card_number_last4: string | null;
  card_type: string | null;
  transaction_id: string;
  payment_status: PaymentStatus;
  mpesa_receipt_number: string | null;
  mpesa_phone_number: string | null;
  paystack_reference: string;
  paystack_access_code: string;
  authorization_url: string;
  created_at: string;
  completed_at: string | null;
  failure_reason: string | null;
}

export type PaginatedPayments<T> = PaginatedResponse<T>;

// The manual payment endpoints use a different representation from the
// existing admin payments list and checkout endpoints.
export type ManualPaymentMethod = "bank_transfer" | "mpesa";
export type ManualPaymentStatus = "pending" | "partial" | "completed" | "refunded";

export interface PaymentRecordPayload {
  booking: number;
  payment_method: ManualPaymentMethod;
  amount: string;
  currency?: string;
  prepayment_amount?: string;
  remaining_amount?: string;
  bank_transfer_reference?: string;
  mpesa_receipt_number?: string;
  mpesa_phone_number?: string;
  payment_status?: ManualPaymentStatus;
  notes?: string;
  completed_at?: string | null;
}

export type PaymentUpdatePayload = Partial<PaymentRecordPayload>;

export interface PaymentRecord {
  booking: number;
  payment_method: ManualPaymentMethod;
  amount: string;
  currency: string;
  prepayment_amount: string;
  remaining_amount: string;
  bank_transfer_reference: string;
  mpesa_receipt_number: string;
  mpesa_phone_number: string;
  payment_status: ManualPaymentStatus;
  notes: string;
  completed_at: string | null;
}

export type BookingPayment = Omit<PaymentRecord, "booking"> & {
  id: number;
  transaction_id: string;
  created_at: string;
};
