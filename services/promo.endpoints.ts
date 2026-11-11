import { api } from "@/lib/axios";
import type { PromoValidationPayload, PromoValidationResponse } from "@/types/promo.types";

export const promoApi = {
  // Preview only: validation does not redeem or mark a promo code as used.
  validate: async (payload: PromoValidationPayload): Promise<PromoValidationResponse> => {
    const { data } = await api.post<PromoValidationResponse>("/promos/validate/", payload);
    return data;
  },
};
