"use client";

import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { promoApi } from "@/services/promo.endpoints";
import type { PromoValidationApiError, PromoValidationPayload, PromoValidationResponse } from "@/types/promo.types";

export function useValidatePromoCode() {
  return useMutation<PromoValidationResponse, AxiosError<PromoValidationApiError>, PromoValidationPayload>({
    mutationKey: ["promos", "validate"],
    mutationFn: promoApi.validate,
    retry: false,
  });
}
