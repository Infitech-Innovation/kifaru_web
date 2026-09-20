"use client";

import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GalleryForm } from "@/features/admin/gallery/createeditgallery";
import {
  useCreateGallery,
  useGallery,
  useGalleryList,
  useUpdateGallery,
} from "@/hooks/useGallery";
import type { GalleryFormData } from "@/types/gallery.types";

function GalleryCreateEditPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = Number(searchParams.get("edit"));
  const galleryId = Number.isFinite(editId) && editId > 0 ? editId : null;
  const galleryList = useGalleryList();
  const gallery = useGallery(galleryId);
  const createGallery = useCreateGallery();
  const updateGallery = useUpdateGallery();

  const existingCount = galleryList.data?.results.length ?? 0;
  const editImage = useMemo(() => {
    if (!galleryId) return null;
    return gallery.data ?? galleryList.data?.results.find((photo) => photo.id === galleryId) ?? null;
  }, [gallery.data, galleryId, galleryList.data?.results]);

  const isEditing = !!galleryId;
  const isLoading = isEditing && gallery.isLoading && !editImage;
  const isSubmitting = createGallery.isPending || updateGallery.isPending;

  async function handleSubmit(data: GalleryFormData) {
    try {
      if (isEditing && galleryId) {
        await updateGallery.mutateAsync({ id: galleryId, data });
      } else {
        await createGallery.mutateAsync(data);
      }

      router.push("/admin/gallery/all");
    } catch {
      window.alert("Unable to save this gallery image right now.");
    }
  }

  if (isLoading) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-[#172338]">
        <p className="font-serif text-lg">Loading gallery image...</p>
      </div>
    );
  }

  if (isEditing && gallery.isError) {
    return (
      <div className="grid min-h-[50vh] place-items-center px-6 text-center text-[#172338]">
        <div>
          <h1 className="font-serif text-3xl">Gallery image unavailable</h1>
          <p className="mt-3 text-[#172338]/60">
            Unable to load this gallery image from the backend.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <GalleryForm
        editImage={editImage}
        existingCount={existingCount}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-[50vh] place-items-center text-[#172338]">
          <p className="font-serif text-lg">Loading gallery form...</p>
        </div>
      }
    >
      <GalleryCreateEditPageContent />
    </Suspense>
  );
}
