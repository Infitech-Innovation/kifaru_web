"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { GalleryCategory } from "@/types/category.types";
import Image from "next/image";
import { GalleryPhoto } from "@/types";

interface GalleryPageProps {
    photos: GalleryPhoto[];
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

export default function GalleryPage({ photos }: GalleryPageProps) {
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

    const handleNextPhoto = () => {
        if (activePhotos.length === 0) return;
        setSelectedPhoto(activePhotos[nextPhotoIndex]);
    };

    const handleDeletePhoto = () => {
        if (!selectedPhoto) return;

        const confirmed = window.confirm(
            `Delete "${selectedPhoto.title}" from the gallery?`,
        );

        if (!confirmed) return;

        // TODO: wire this to actual delete logic.
        setSelectedPhoto(null);
    };

    if (activePhotos.length === 0) {
        return (
            <main className="grid min-h-screen place-items-center bg-[#fffdf4] px-6">
                <div className="text-center text-[#172338]">
                    <h1 className="font-serif text-3xl">Gallery unavailable</h1>

                    <p className="mt-3 text-[#172338]/60">
                        There are currently no active gallery images.
                    </p>

                    <Button className="mt-6 bg-[#172338] text-white">
                        <Link href="/admin/gallery">Return Home</Link>
                    </Button>
                </div>
            </main>
        );
    }

    return (
        <main
            className={cn(
                "relative min-h-screen overflow-hidden",
                "text-[#172338]",
            )}
        >
            <div className="flex min-h-screen w-full max-w-[1800px] flex-col">
                {/* Back link */}
                <div className="shrink-0">
                    <Button
                        variant="ghost"
                        className={cn(
                            "h-auto gap-2 p-0",
                            "font-serif text-[1.05rem] font-normal text-[#172338]/70",
                            "hover:bg-transparent hover:text-[#172338]",
                        )}
                    >
                        <Link href="/admin/gallery" className="flex items-center gap-2 pb-6">
                            <ChevronLeft className="size-5 stroke-[1.5]" />
                            Back to Gallery
                        </Link>
                    </Button>
                </div>

                {/* Gallery header */}
                <section className="flex-1 pt-2">
                    <div className="grid w-full gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {activePhotos.map((photo) => (
                            <GalleryImage
                                key={photo.id}
                                photo={photo}
                                className="min-h-[280px] sm:min-h-[320px] lg:min-h-[360px]"
                                onClick={() => setSelectedPhoto(photo)}
                            />
                        ))}
                    </div>
                </section>
            </div>

            {selectedPhoto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 md:p-10">
                    <div
                        className="absolute inset-0"
                        onClick={() => setSelectedPhoto(null)}
                    />
                    <article
                        className="relative z-10 flex h-full max-h-[85vh] w-full max-w-[1240px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl md:flex-row"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* Image Panel */}
                        <div className="relative h-64 w-full bg-black md:h-full md:w-[68%]">
                            <Image
                                src={selectedPhoto.image}
                                alt={selectedPhoto.title}
                                fill
                                className="object-cover"
                                priority
                            />
                        </div>

                        {/* Details Panel */}
                        <div className="flex flex-1 flex-col justify-between p-8 md:p-12">
                            {/* Header Content */}
                            <div>
                                <h2 className="font-serif text-3xl font-normal tracking-wide text-[#1c2838] md:text-4xl">
                                    {selectedPhoto.title}
                                </h2>
                                <p className="mt-4 text-sm font-light text-slate-500 leading-relaxed">
                                    {galleryDescriptions[selectedPhoto.category] ?? "Explore this gallery image in full detail."}
                                </p>
                            </div>

                            {/* Actions / Buttons Stack */}
                            <div className="mt-8 flex flex-col gap-3">
                                <Link
                                    href={`/admin/gallery/create?edit=${selectedPhoto.id}`}
                                    className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#FAF0D7] text-sm font-normal text-[#2b251a] transition hover:bg-[#F5E5C0]"
                                >
                                    Edit Image Details
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleNextPhoto}
                                    className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-normal text-slate-700 transition hover:bg-slate-50"
                                >
                                    Next Gallery
                                </button>

                                <button
                                    type="button"
                                    onClick={handleDeletePhoto}
                                    className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-red-100 bg-red-50 text-sm font-normal text-red-600 transition hover:bg-red-100"
                                >
                                    Delete
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSelectedPhoto(null)}
                                    className="mt-1 text-center text-sm font-light text-slate-500 hover:text-slate-800 transition"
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
    return (
        <figure
            onClick={onClick}
            className={cn(
                "group relative m-0 cursor-pointer overflow-hidden rounded-[14px]",
                "bg-[#e9e6db]",
                className,
            )}
        >
            <Image
                src={photo.image}
                alt={photo.title}
                width={800}
                height={600}
                sizes="(max-width: 600px) 100vw, (max-width: 950px) 50vw, 50vw"
                draggable={false}
                className={cn(
                    "absolute inset-0 h-full w-full object-cover",
                    "transition-transform duration-700 ease-out",
                    "group-hover:scale-[1.025]",
                )}
            />

            <figcaption className="sr-only">{photo.title}</figcaption>
        </figure>
    );
}