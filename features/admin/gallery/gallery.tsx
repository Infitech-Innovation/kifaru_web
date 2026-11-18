"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDeleteGallery } from "@/hooks/useGallery";
import { getMediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { GalleryCategory } from "@/types/category.types";
import Image from "next/image";
import type { GalleryPhoto } from "@/types/gallery.types";

interface GalleryPageProps {
    photos: GalleryPhoto[];
    isError?: boolean;
    isLoading?: boolean;
}

const galleryDescriptions: Record<GalleryCategory, string> = {
    lifestyle: "Discover moments that celebrate comfort, beauty and lifestyle.",
    property_showcase:
        "Explore beautifully presented spaces, architecture and property details.",
    amenities:
        "Discover carefully designed amenities created for comfort and relaxation.",
    location:
        "Explore the beauty, character and atmosphere of our surroundings.",
    events:
        "A collection of memorable celebrations, gatherings and special occasions.",
    dining:
        "Discover thoughtfully prepared dining experiences and beautiful settings.",
    activities:
        "Explore exciting experiences, outdoor adventures and memorable activities.",
    other:
        "A curated collection of beautiful moments from across our gallery.",
};

export default function GalleryPage({ isError = false, isLoading = false, photos }: GalleryPageProps) {
    const router = useRouter();
    const deleteGallery = useDeleteGallery();
    const [isDeletePending, setIsDeletePending] = useState(false);
    const [deleteCountdown, setDeleteCountdown] = useState(5);
    const activePhotos = useMemo(() => {
        return photos
            .filter((photo) => photo.is_active)
            .sort((a, b) => a.order - b.order);
    }, [photos]);

    const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
    const selectedIndex = selectedPhoto
        ? activePhotos.findIndex((photo) => photo.id === selectedPhoto.id)
        : -1;
    const nextPhotoIndex = selectedIndex >= 0 ? (selectedIndex + 1) % activePhotos.length : 0;

    const openPhoto = (photo: GalleryPhoto) => {
        setIsDeletePending(false);
        setDeleteCountdown(5);
        setSelectedPhoto(photo);
    };

    const closePhoto = () => {
        setIsDeletePending(false);
        setDeleteCountdown(5);
        setSelectedPhoto(null);
    };

    const handleNextPhoto = () => {
        if (activePhotos.length === 0) return;
        openPhoto(activePhotos[nextPhotoIndex]);
    };

    const handleDeletePhoto = () => {
        if (!selectedPhoto) return;
        setDeleteCountdown(5);
        setIsDeletePending(true);
    };

    const finalizeDeletePhoto = useCallback(async () => {
        if (!selectedPhoto) return;
        try {
            await deleteGallery.mutateAsync(selectedPhoto.id);
            setIsDeletePending(false);
            setSelectedPhoto(null);
            router.replace("/admin/gallery/all");
        } catch {
            setIsDeletePending(false);
            setDeleteCountdown(5);
            // window.alert("Unable to delete this gallery image right now.");
        }
    }, [deleteGallery, router, selectedPhoto]);

    const handleUndoDelete = () => {
        setIsDeletePending(false);
        setDeleteCountdown(5);
    };

    useEffect(() => {
        if (!isDeletePending) return;

        const timeoutId = window.setTimeout(() => {
            if (deleteCountdown <= 1) {
                void finalizeDeletePhoto();
                return;
            }

            setDeleteCountdown((current) => current - 1);
        }, 1000);

        return () => window.clearTimeout(timeoutId);
    }, [deleteCountdown, finalizeDeletePhoto, isDeletePending]);

    if (isLoading) {
        return (
            <main
                className={cn(
                    "admin-page relative min-h-screen overflow-hidden",
                    "text-[#1c1c1c]",
                )}
            >
                <div className="flex min-h-screen w-full max-w-[1800px] flex-col">
                    <div className="flex shrink-0 items-center justify-between gap-4">
                        <Button
                            variant="ghost"
                            className={cn(
                                "h-auto gap-2 p-0",
                                "font-serif text-[1.05rem] font-normal text-[#1c1c1c]/70",
                                "hover:bg-transparent hover:text-[#1c1c1c]",
                            )}
                        >
                            <Link href="/admin/gallery" className="flex items-center gap-2 pb-6">
                                <ChevronLeft className="size-5 stroke-[1.5]" />
                                Back to Gallery
                            </Link>
                        </Button>

                        <Link
                            href="/admin/gallery/create"
                            className="inline-flex h-11 items-center justify-center rounded-xl bg-[#b89b5e] px-5 font-serif text-sm text-[#1c1c1c] transition hover:bg-[#a88b52]"
                        >
                            Add Image
                        </Link>
                    </div>

                    <section className="flex-1 pt-2">
                        <GalleryGridSkeleton />
                    </section>
                </div>
            </main>
        );
    }

    if (isError) {
        return (
            <main className="admin-page grid min-h-screen place-items-center bg-[#faf8f5] px-6">
                <div className="text-center text-[#1c1c1c]">
                    <h1 className="font-serif text-3xl">Gallery unavailable</h1>

                    <p className="mt-3 text-[#1c1c1c]/60">
                        Unable to load gallery images from the backend.
                    </p>

                    <Button className="mt-6 bg-[#b89b5e] text-[#1c1c1c]">
                        <Link href="/admin/gallery">Return Home</Link>
                    </Button>
                </div>
            </main>
        );
    }

    if (activePhotos.length === 0) {
        return (
            <main className="admin-page grid min-h-screen place-items-center bg-[#faf8f5] px-6">
                <div className="text-center text-[#1c1c1c]">
                    <h1 className="font-serif text-3xl">Gallery unavailable</h1>

                    <p className="mt-3 text-[#1c1c1c]/60">
                        There are currently no active gallery images.
                    </p>

                    <Button className="mt-6 bg-[#b89b5e] text-[#1c1c1c]">
                        <Link href="/admin/gallery">Return Home</Link>
                    </Button>
                </div>
            </main>
        );
    }

    return (
        <main
            className={cn(
                "admin-page relative min-h-screen overflow-hidden",
                "text-[#1c1c1c]",
            )}
        >
            <div className="flex min-h-screen w-full max-w-[1800px] flex-col">
                {/* Back link */}
                <div className="flex shrink-0 items-center justify-between gap-4">
                    <Button
                        variant="ghost"
                        className={cn(
                            "h-auto gap-2 p-0",
                            "font-serif text-[1.05rem] font-normal text-[#1c1c1c]/70",
                            "hover:bg-transparent hover:text-[#1c1c1c]",
                        )}
                    >
                        <Link href="/admin/gallery" className="flex items-center gap-2 pb-6">
                            <ChevronLeft className="size-5 stroke-[1.5]" />
                            Back to Gallery
                        </Link>
                    </Button>

                    <Link
                        href="/admin/gallery/create"
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-[#b89b5e] px-5 font-serif text-sm text-[#1c1c1c] transition hover:bg-[#a88b52]"
                    >
                        Add Image
                    </Link>
                </div>

                {/* Gallery header */}
                <section className="flex-1 pt-2">
                    <div className="grid w-full gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {activePhotos.map((photo) => (
                            <GalleryImage
                                key={photo.id}
                                photo={photo}
                                className="min-h-[280px] sm:min-h-[320px] lg:min-h-[360px]"
                                onClick={() => openPhoto(photo)}
                            />
                        ))}
                    </div>
                </section>
            </div>

            {selectedPhoto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 md:p-10">
                    <div
                        className="absolute inset-0"
                        onClick={closePhoto}
                    />
                    <article
                        className="relative z-10 flex h-full max-h-[85vh] w-full max-w-[1240px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl md:flex-row"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* Image Panel */}
                        <div className="relative h-64 w-full bg-black md:h-full md:w-[68%]">
                            <Image
                                src={getMediaUrl(selectedPhoto.image)}
                                alt={selectedPhoto.title}
                                fill
                                className="object-cover"
                                priority
                                unoptimized
                            />
                            {isDeletePending && (
                                <div className="absolute inset-x-4 bottom-4 z-20 rounded-xl border border-red-300/70 bg-red-600/92 p-3 text-white shadow-2xl backdrop-blur-sm sm:inset-x-6 sm:bottom-6">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/75">
                                                Delete pending
                                            </p>
                                            <p className="mt-1 font-serif text-2xl text-white">
                                                Deleting in {deleteCountdown}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleUndoDelete}
                                            disabled={deleteGallery.isPending}
                                            className="inline-flex h-11 items-center justify-center rounded-lg border border-white/45 bg-white px-5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            Undo
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Details Panel */}
                        <div className="flex flex-1 flex-col justify-between p-8 md:p-12">
                            {/* Header Content */}
                            <div>
                                <h2 className="font-serif text-3xl font-normal tracking-wide text-[#1c1c1c] md:text-4xl">
                                    {selectedPhoto.title}
                                </h2>
                                <p className="mt-4 text-sm font-light text-[#6b6b6b] leading-relaxed">
                                    {galleryDescriptions[selectedPhoto.category] ?? "Explore this gallery image in full detail."}
                                </p>
                            </div>

                            {/* Actions / Buttons Stack */}
                            <div className="mt-8 flex flex-col gap-3">
                                <Link
                                    href={`/admin/gallery/create?edit=${selectedPhoto.id}`}
                                    className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#f1ece3] text-sm font-normal text-[#1c1c1c] transition hover:bg-[#f1ece3]"
                                >
                                    Edit Image Details
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleNextPhoto}
                                    className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-[#e3dbce] bg-white text-sm font-normal text-[#6b6b6b] transition hover:bg-[#faf8f5]"
                                >
                                    Next Gallery
                                </button>

                                <button
                                    type="button"
                                    onClick={handleDeletePhoto}
                                    disabled={deleteGallery.isPending || isDeletePending}
                                    className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-red-100 bg-red-50 text-sm font-normal text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {deleteGallery.isPending
                                        ? "Deleting..."
                                        : isDeletePending
                                            ? "Delete pending"
                                            : "Delete"}
                                </button>

                                <button
                                    type="button"
                                    onClick={closePhoto}
                                    className="mt-1 text-center text-sm font-light text-[#6b6b6b] hover:text-[#1c1c1c] transition"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </article>
                </div>
            )}
        </main>
    );
}

interface GalleryImageProps {
    photo: GalleryPhoto;
    className?: string;
    onClick?: () => void;
}

function GalleryImage({ photo, className, onClick }: GalleryImageProps) {
    const [isLoaded, setIsLoaded] = useState(false);

    return (
        <figure
            onClick={onClick}
            className={cn(
                "group relative m-0 cursor-pointer overflow-hidden rounded-[14px]",
                "bg-[#f1ece3]",
                className,
            )}
        >
            {!isLoaded && (
                <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#e9e3d7] via-[#f6f1e8] to-[#dde7dc]" />
            )}
            <Image
                src={getMediaUrl(photo.image)}
                alt={photo.title}
                width={800}
                height={600}
                sizes="(max-width: 600px) 100vw, (max-width: 950px) 50vw, 50vw"
                draggable={false}
                className={cn(
                    "absolute inset-0 h-full w-full object-cover",
                    "transition-transform duration-700 ease-out",
                    "group-hover:scale-[1.025]",
                    !isLoaded && "opacity-0",
                )}
                onLoad={() => setIsLoaded(true)}
                unoptimized
            />

            <figcaption className="sr-only">{photo.title}</figcaption>
        </figure>
    );
}

function GalleryGridSkeleton() {
    return (
        <div className="grid w-full gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 9 }).map((_, index) => (
                <div
                    key={`gallery-grid-skeleton-${index}`}
                    className={cn(
                        "relative min-h-[280px] overflow-hidden rounded-[14px] sm:min-h-[320px] lg:min-h-[360px]",
                        "bg-[#f1ece3]"
                    )}
                >
                    <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#e9e3d7] via-[#f6f1e8] to-[#dde7dc]" />
                </div>
            ))}
        </div>
    );
}
