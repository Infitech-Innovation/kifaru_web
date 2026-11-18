"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { propertyApi } from "@/services/property.endpoints";
import { PROPERTY_QUERY_KEY } from "@/hooks/useProperty";
import type { PricingOption } from "@/types/property.types";

export function useCreatePropertyPricing() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { adminSuccessMessage: "Property pricing added successfully" },
    mutationFn: ({ slug, payload }: { slug: string; payload: Omit<PricingOption, "id"> }) => propertyApi.createPricing(slug, payload),
    retry: false,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROPERTY_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ["booking-price"] });
    },
  });
}
