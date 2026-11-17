import { api } from "@/lib/axios";
import type {
  CreatePromoCodePayload,
  GeneratePromoCodeResponse,
  PromoCode,
  PromoCodeListResponse,
  PromoUsageListResponse,
  PromoValidationPayload,
  PromoValidationResponse,
  UpdatePromoCodePayload,
} from "@/types/promo.types";

export type PromoId = number | string;

export const promoApi = {
  getAll: async (
    page = 1,
    signal?: AbortSignal,
  ): Promise<PromoCodeListResponse> => {
    const { data } = await api.get<PromoCodeListResponse>("/promos/", {
      params: { page },
      signal,
    });
    return data;
  },

  create: async (payload: CreatePromoCodePayload): Promise<PromoCode> => {
    const { data } = await api.post<PromoCode>("/promos/", payload);
    return data;
  },

  getById: async (
    id: PromoId,
    signal?: AbortSignal,
  ): Promise<PromoCode> => {
    const { data } = await api.get<PromoCode>(`/promos/${id}/`, { signal });
    return data;
  },

  update: async (
    id: PromoId,
    payload: UpdatePromoCodePayload,
  ): Promise<PromoCode> => {
    const { data } = await api.patch<PromoCode>(`/promos/${id}/`, payload);
    return data;
  },

  replace: async (
    id: PromoId,
    payload: CreatePromoCodePayload,
  ): Promise<PromoCode> => {
    const { data } = await api.put<PromoCode>(`/promos/${id}/`, payload);
    return data;
  },

  delete: async (id: PromoId): Promise<void> => {
    await api.delete(`/promos/${id}/`);
  },

  getUsage: async (
    id: PromoId,
    page = 1,
    signal?: AbortSignal,
  ): Promise<PromoUsageListResponse> => {
    const { data } = await api.get<PromoUsageListResponse>(
      `/promos/${id}/usage/`,
      { params: { page }, signal },
    );
    return data;
  },

  generate: async (
    prefix?: string,
    signal?: AbortSignal,
  ): Promise<GeneratePromoCodeResponse> => {
    const { data } = await api.get<GeneratePromoCodeResponse>(
      "/promos/generate/",
      { params: prefix === undefined ? undefined : { prefix }, signal },
    );
    return data;
  },

  // Preview only: validation does not redeem or mark a promo code as used.
  validate: async (payload: PromoValidationPayload): Promise<PromoValidationResponse> => {
    const { data } = await api.post<PromoValidationResponse>("/promos/validate/", payload);
    return data;
  },
};
