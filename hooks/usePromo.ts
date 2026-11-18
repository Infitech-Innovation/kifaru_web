"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { promoApi, type PromoId } from "@/services/promo.endpoints";
import type {
  CreatePromoCodePayload,
  PromoValidationApiError,
  PromoValidationPayload,
  PromoValidationResponse,
  UpdatePromoCodePayload,
} from "@/types/promo.types";

export const promoKeys = {
  all: ["promos"] as const,
  lists: () => [...promoKeys.all, "list"] as const,
  list: (page: number) => [...promoKeys.lists(), page] as const,
  details: () => [...promoKeys.all, "detail"] as const,
  detail: (id: PromoId) => [...promoKeys.details(), id] as const,
  usages: (id: PromoId) => [...promoKeys.all, "usage", id] as const,
  usage: (id: PromoId, page: number) => [...promoKeys.usages(id), page] as const,
};

export function usePromoList(page = 1, enabled = true) {
  return useQuery({
    queryKey: promoKeys.list(page),
    queryFn: ({ signal }) => promoApi.getAll(page, signal),
    enabled,
    staleTime: 60_000,
  });
}

export function usePromo(id?: PromoId | null) {
  return useQuery({
    queryKey: promoKeys.detail(id ?? "missing"),
    queryFn: ({ signal }) => {
      if (id === undefined || id === null) {
        throw new Error("A promo code ID is required to fetch its details.");
      }
      return promoApi.getById(id, signal);
    },
    enabled: id !== undefined && id !== null,
    staleTime: 60_000,
  });
}

export function usePromoUsage(id?: PromoId | null, page = 1) {
  return useQuery({
    queryKey: promoKeys.usage(id ?? "missing", page),
    queryFn: ({ signal }) => {
      if (id === undefined || id === null) {
        throw new Error("A promo code ID is required to fetch its usage.");
      }
      return promoApi.getUsage(id, page, signal);
    },
    enabled: id !== undefined && id !== null,
    staleTime: 60_000,
  });
}

export function useCreatePromoCode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePromoCodePayload) => promoApi.create(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: promoKeys.lists() }),
  });
}

export function useUpdatePromoCode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: PromoId;
      payload: UpdatePromoCodePayload;
    }) => promoApi.update(id, payload),
    onSuccess: (promo, variables) => {
      queryClient.setQueryData(promoKeys.detail(variables.id), promo);
      void queryClient.invalidateQueries({ queryKey: promoKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: promoKeys.usages(variables.id),
      });
    },
  });
}

export function useDeletePromoCode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: PromoId) => promoApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: promoKeys.detail(id), exact: true });
      queryClient.removeQueries({ queryKey: promoKeys.usages(id) });
      void queryClient.invalidateQueries({ queryKey: promoKeys.lists() });
    },
  });
}

export function useGeneratePromoCode() {
  return useMutation({
    meta: { adminSuccessMessage: "Promo code generated" },
    mutationFn: ({ prefix }: { prefix?: string } = {}) =>
      promoApi.generate(prefix),
  });
}

export function useValidatePromoCode() {
  return useMutation<PromoValidationResponse, AxiosError<PromoValidationApiError>, PromoValidationPayload>({
    mutationKey: ["promos", "validate"],
    mutationFn: promoApi.validate,
    retry: false,
  });
}
