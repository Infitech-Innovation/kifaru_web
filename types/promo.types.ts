export interface PromoValidationPayload {
  code: string;
  booking_amount?: number;
}

export interface ValidPromoResponse {
  valid: true;
  code: string;
  discount_type: string;
  discount_value: number;
  discount_amount?: number;
  final_amount?: number;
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
