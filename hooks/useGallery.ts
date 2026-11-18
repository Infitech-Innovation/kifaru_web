import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { galleryApi } from "@/services/gallery.endpoints";
import type {
  GalleryFormData,
  GalleryPhoto,
  GalleryUpdatePayload,
  PropertyGalleryResponse,
} from "@/types/gallery.types";

// --- QUERY KEYS ---

export const galleryKeys = {
  all: ["gallery"] as const,
  lists: () => [...galleryKeys.all, "list"] as const,
  list: () => [...galleryKeys.lists()] as const,
  details: () => [...galleryKeys.all, "detail"] as const,
  detail: (id: number) => [...galleryKeys.details(), id] as const,
};

// --- GET ALL ---

export const useGalleryList = () => {
  return useQuery<PropertyGalleryResponse<GalleryPhoto>>({
    queryKey: galleryKeys.list(),
    queryFn: galleryApi.getAll,
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });
};

// --- GET BY ID ---

export const useGallery = (id?: number | null) => {
  return useQuery<GalleryPhoto>({
    queryKey: galleryKeys.detail(id ?? 0),
    queryFn: () => galleryApi.getById(id as number),
    enabled: !!id,
  });
};

// --- CREATE ---

export const useCreateGallery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { adminSuccessMessage: "Gallery image added successfully" },
    mutationFn: (data: GalleryFormData) => galleryApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: galleryKeys.lists() });
    },
  });
};
// --- UPDATE ---

export const useUpdateGallery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { adminSuccessMessage: "Gallery image updated successfully" },
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: GalleryUpdatePayload;
    }) => galleryApi.update(id, data),
    onSuccess: (updatedGallery, variables) => {
      queryClient.setQueryData(galleryKeys.detail(variables.id), updatedGallery);
      queryClient.invalidateQueries({
        queryKey: galleryKeys.lists(),
      });
    },
  });
};

// --- DELETE ---

export const useDeleteGallery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { adminSuccessMessage: "Gallery image deleted successfully" },
    mutationFn: galleryApi.delete,
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({
        queryKey: galleryKeys.detail(deletedId),
        exact: true,
      });
      queryClient.invalidateQueries({
        queryKey: galleryKeys.lists(),
      });
    },
  });
};
