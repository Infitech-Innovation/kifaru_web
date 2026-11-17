import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { getMediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { GalleryPhoto } from "@/types/gallery.types";

interface GalleryHeroProps {
    photos: GalleryPhoto[];
    isLoading?: boolean;
}

const imagePositions = [
    // Front image
    "z-30 left-0 top-[22%] h-[52%] w-[64%] rotate-0 md:left-[2%] md:top-[20%] md:h-[56%] md:w-[62%]",
    // Middle image
    "z-20 left-0 top-[10%] h-[32%] w-[72%] -rotate-[1deg] md:top-[8%] md:h-[34%] md:w-[70%]",
    // Back image
    "z-10 left-[12%] top-[2%] h-[80%] w-[76%] -rotate-[2deg] md:left-[16%] md:h-[84%] md:w-[72%]",
];

export default function GalleryHero({ isLoading = false, photos }: GalleryHeroProps) {
    const visiblePhotos = photos
        .filter((photo) => photo.is_active)
        .sort((a, b) => a.order - b.order)
        .slice(0, 3);

    return (
        <section
            className={cn(
                "admin-page relative grid min-h-screen w-full overflow-hidden text-[#172338]",
                "grid-cols-1 lg:grid-cols-[1.02fr_0.98fr]",
                "px-4 sm:px-6 lg:px-8"
            )}
        >
            {/* Layered Image Canvas Container */}
            <div
                className={cn(
                    "relative min-h-[380px] sm:min-h-[480px] lg:min-h-screen",
                    "w-full max-w-2xl justify-self-center lg:max-w-none"
                )}
            >
                <div className="absolute inset-0">
                    {isLoading ? (
                        imagePositions.map((position, index) => (
                            <div
                                key={`gallery-hero-skeleton-${index}`}
                                className={cn(
                                    "absolute m-0 overflow-hidden bg-white shadow-xl",
                                    "rounded-xl border-[6px] border-white sm:rounded-2xl sm:border-[10px] lg:rounded-[22px] lg:border-[14px]",
                                    "shadow-[0_20px_40px_rgba(24,36,58,0.08)]",
                                    position
                                )}
                            >
                                <div className="h-full w-full animate-pulse bg-gradient-to-br from-[#eee8da] via-[#f8f4ea] to-[#dfe7dc]" />
                            </div>
                        ))
                    ) : visiblePhotos.length > 0 ? (
                        visiblePhotos.map((photo, index) => (
                            <figure
                                key={photo.id}
                                className={cn(
                                    "absolute m-0 overflow-hidden bg-white shadow-xl transition-transform duration-300",
                                    "rounded-xl border-[6px] border-white sm:rounded-2xl sm:border-[10px] lg:rounded-[22px] lg:border-[14px]",
                                    "shadow-[0_20px_40px_rgba(24,36,58,0.08)]",
                                    imagePositions[index]
                                )}
                            >
                                <Image
                                    fill
                                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 50vw, 40vw"
                                    src={getMediaUrl(photo.image)}
                                    alt={photo.title}
                                    draggable={false}
                                    priority={index === 0}
                                    className="block h-full w-full select-none object-cover"
                                    unoptimized
                                />
                                <figcaption className="sr-only">{photo.title}</figcaption>
                            </figure>
                        ))
                    ) : (
                        <div
                            className={cn(
                                "absolute left-[4%] top-[12%] flex h-[70%] w-[82%] items-center justify-center",
                                "rounded-[22px] border border-dashed border-[#172338]/20 bg-[#172338]/[0.035]",
                                "px-8 text-center shadow-[0_20px_40px_rgba(24,36,58,0.05)]"
                            )}
                        >
                            <p className="max-w-xs font-serif text-base text-[#172338]/55 sm:text-lg">
                                Add gallery images to preview them here.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Content Section */}
            <div className="relative z-40 flex items-center justify-center py-10 lg:py-0">
                <div className="w-full max-w-xl text-center lg:text-left">
                    <h1
                        className={cn(
                            "font-serif font-normal text-slate-900",
                            "text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl",
                            "leading-[1.1] tracking-tight"
                        )}
                    >
                        Discover the Kifaru Experience
                    </h1>

                    <p
                        className={cn(
                            "mt-4 font-serif italic text-[#172338]/70 sm:mt-6",
                            "text-base sm:text-lg md:text-xl lg:text-2xl",
                            "leading-relaxed"
                        )}
                    >
                        Luxury spaces, scenic surroundings, and unforgettable moments.
                    </p>

                    {/* Action Buttons */}
                    <div className="mt-8 flex flex-col items-center gap-4 sm:mt-10 sm:flex-row sm:justify-center lg:justify-start">
                        <Link
                            href="/admin/gallery/create"
                            className={cn(
                                "inline-flex h-12 w-full items-center justify-center rounded-xl sm:h-14 sm:w-auto sm:min-w-[178px]",
                                "border border-[#172338] bg-transparent px-6 font-serif text-base text-[#172338]",
                                "transition-all duration-200 hover:bg-[#172338]/5"
                            )}
                        >
                            Add New Image
                        </Link>

                        {visiblePhotos.length > 0 ? (
                            <Button
                                className={cn(
                                    "h-12 w-full rounded-xl sm:h-14 sm:w-auto sm:min-w-[178px]",
                                    "border border-[#172338] bg-[#172338] px-6",
                                    "font-serif text-base text-white shadow-none",
                                    "transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#172338]/90"
                                )}
                            >
                                <Link href="/admin/gallery/all">View Gallery</Link>
                            </Button>
                        ) : (
                            <Button
                                disabled
                                aria-disabled="true"
                                className={cn(
                                    "h-12 w-full cursor-not-allowed rounded-xl sm:h-14 sm:w-auto sm:min-w-[178px]",
                                    "border border-[#172338]/25 bg-[#172338]/25 px-6",
                                    "font-serif text-base text-white shadow-none"
                                )}
                            >
                                View Gallery
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
