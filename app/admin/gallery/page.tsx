"use client";

import GalleryHero from "@/features/admin/gallery/galleryhero";
import { useGalleryList } from "@/hooks/useGallery";

export default function AdminGalleryPage() {
  const { data, isError, isLoading } = useGalleryList();

  if (isError) {
    return (
      <section className="grid min-h-[50vh] place-items-center bg-[#faf8f5] px-6 text-center text-[#1c1c1c]">
        <div>
          <h1 className="font-serif text-3xl">Gallery unavailable</h1>
          <p className="mt-3 text-[#1c1c1c]/60">
            Unable to load gallery images from the backend.
          </p>
        </div>
      </section>
    );
  }

  return (
    <GalleryHero isLoading={isLoading} photos={data?.results ?? []} />
  );
}
