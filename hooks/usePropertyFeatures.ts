"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { propertyApi } from "@/services/property.endpoints";
import { PROPERTY_QUERY_KEY } from "@/hooks/useProperty";
import type { Feature } from "@/types/property.types";

export function useCreatePropertyFeature() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { adminSuccessMessage: "Property feature added successfully" },
    mutationFn: ({ slug, payload }: { slug: string; payload: Omit<Feature, "id"> }) => propertyApi.createFeature(slug, payload),
    retry: false,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROPERTY_QUERY_KEY });
    },
  });
}
