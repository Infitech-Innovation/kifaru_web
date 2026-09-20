"use client";

import GalleryPage from "@/features/admin/gallery/gallery";
import { useGalleryList } from "@/hooks/useGallery";

export default function Page() {
    const { data, isError, isLoading } = useGalleryList();

    return (
        <GalleryPage
            isError={isError}
            isLoading={isLoading}
            photos={data?.results ?? []}
        />
    );
}
