"use client";

import Image from "next/image";
import { useState } from "react";
import type { PropertyImage } from "@/types/property.types";
import { FALLBACK_IMAGE_SRC, resolveImageSrc as imageSrc } from "@/hooks/resolveImage";

export default function GallerySection({ gallery }: { gallery: PropertyImage[] }) {
  const [visibleCount, setVisibleCount] = useState(8);
  const ordered = [...gallery].sort((a, b) => a.order - b.order);

  if (ordered.length === 0) return null;

  return (
    <section className="bg-white px-4 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
            Visual Tour
          </p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-[var(--kifaru-primary)]">
            Gallery
          </h2>
        </div>

        <div className="grid auto-rows-[230px] gap-4 md:grid-cols-4">
          {ordered.slice(0, visibleCount).map((photo, index) => (
            <div
              key={`${imageSrc(photo.image) ?? FALLBACK_IMAGE_SRC}-${index}`}
              className={[
                "group relative overflow-hidden rounded-lg bg-black",
                index === 0 ? "md:col-span-2 md:row-span-2" : "",
                index === 3 ? "md:col-span-2" : "",
              ].join(" ")}
            >
              <Image
                unoptimized
                src={imageSrc(photo.image) ?? FALLBACK_IMAGE_SRC}
                alt={`${photo.category} view ${index + 1}`}
                fill
                sizes="(min-width: 768px) 25vw, 100vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
        {visibleCount < ordered.length && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + 8)}
              className="inline-flex items-center justify-center rounded-md border border-black/10 bg-white px-5 py-3 text-sm font-semibold text-[var(--kifaru-primary)] transition hover:border-[var(--kifaru-accent)] hover:bg-[var(--kifaru-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kifaru-accent)]"
            >
              Load More
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

