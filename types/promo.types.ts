import type { PaginatedResponse } from "./common.types";

export type PromoDiscountType = "full" | "percentage";

export interface PromoCode {
  id: number;
  code: string;
  discount_type: PromoDiscountType;
  discount_value: number;
  is_active: boolean;
  max_uses: number;
  times_used: number;
  uses_remaining: string;
  valid_from: string | null;
  valid_until: string | null;
  description: string;
  created_by_email: string;
  is_valid: boolean;
  is_expired: boolean;
  is_exhausted: boolean;
  created_at: string;
  updated_at: string;
}

export type PromoCodeListResponse = PaginatedResponse<PromoCode>;

export interface CreatePromoCodePayload {
  code: string;
  discount_type: PromoDiscountType;
  discount_value?: number;
  max_uses?: number;
  valid_from?: string;
  valid_until?: string;
  description?: string;
}

export type UpdatePromoCodePayload = Partial<CreatePromoCodePayload> & {
  is_active?: boolean;
};

export interface PromoUsage {
  id?: number;
  booking_reference: string;
  guest_name: string;
  property_name: string;
  used_at: string;
}

export type PromoUsageListResponse = PaginatedResponse<PromoUsage>;

export interface GeneratePromoCodeResponse {
  code: string;
}

export interface PromoValidationPayload {
  code: string;
  booking_amount?: number;
}

export interface ValidPromoResponse {
  valid: true;
  code: string;
  discount_type: string;
  discount_value: number;
  discount_amount?: number | string;
  final_amount?: number | string;
  message: string;
}

export interface InvalidPromoResponse {
  valid: false;
  code: string;
  error: string;
}

export type PromoValidationResponse = ValidPromoResponse | InvalidPromoResponse;

export interface PromoValidationApiError {
  error?: string;
  detail?: string;
  message?: string;
}
