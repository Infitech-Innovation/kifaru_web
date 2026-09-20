"use client";

import GalleryHero from "@/features/admin/gallery/galleryhero";
import { useGalleryList } from "@/hooks/useGallery";

export default function AdminGalleryPage() {
  const { data, isError, isLoading } = useGalleryList();

  if (isError) {
    return (
      <section className="grid min-h-[50vh] place-items-center bg-[#fffdf4] px-6 text-center text-[#172338]">
        <div>
          <h1 className="font-serif text-3xl">Gallery unavailable</h1>
          <p className="mt-3 text-[#172338]/60">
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
