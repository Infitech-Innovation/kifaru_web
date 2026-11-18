"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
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
      // The shared mutation handler displays the error; keep the form available.
    }
  }

  if (isLoading) {
    return (
      <LoadingSkeleton label="Loading gallery image" variant="form" />
    );
  }

  if (isEditing && gallery.isError) {
    return (
      <div className="grid min-h-[50vh] place-items-center px-6 text-center text-[#1c1c1c]">
        <div>
          <h1 className="font-serif text-3xl">Gallery image unavailable</h1>
          <p className="mt-3 text-[#1c1c1c]/60">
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
        <LoadingSkeleton label="Loading gallery form" variant="form" />
      }
    >
      <GalleryCreateEditPageContent />
    </Suspense>
  );
}
