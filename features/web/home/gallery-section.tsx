"use client";

import Image from "next/image";
import { useState } from "react";
import { type GalleryItem } from "@/data/web-home";
import { useGalleryList } from "@/hooks/useGallery";
import type { GalleryPhoto } from "@/types/gallery.types";

function toGalleryItem(photo: GalleryPhoto, index: number): GalleryItem {
  return {
    id: photo.id,
    title: photo.title,
    image: photo.image,
    wide: index % 3 === 0,
  };
}

function GalleryCard({
  item,
  className,
}: {
  item: GalleryItem;
  className: string;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-md bg-zinc-100 ${className}`}
    >
      {!loaded && <div className="absolute inset-0 animate-pulse bg-zinc-200" aria-hidden="true" />}
      <Image
        src={item.image}
        alt={item.title}
        fill
        sizes="(max-width: 768px) 100vw, 420px"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`object-cover transition duration-700 hover:scale-105 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
      <div className="absolute inset-0 grid place-items-center bg-black/0 opacity-0 transition duration-300 hover:bg-black/35 hover:opacity-100">
        <p className="px-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-white">
          {item.title}
        </p>
      </div>
    </div>
  );
}

function StaticGallery({ items }: { items: GalleryItem[] }) {
  return (
    <div className="grid gap-4 px-4 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))] md:px-10">
      {items.map((item) => (
        <GalleryCard
          key={item.id}
          item={item}
          className="h-64 md:h-80"
        />
      ))}
    </div>
  );
}

function GalleryRow({
  items,
  reverse,
}: {
  items: GalleryItem[];
  reverse?: boolean;
}) {
  return (
    <div className="overflow-hidden">
      <div
        className={[
          "flex w-max gap-4",
          reverse
            ? "animate-[galleryReverse_34s_linear_infinite]"
            : "animate-[gallery_30s_linear_infinite]",
        ].join(" ")}
      >
        {[...items, ...items].map((item, index) => (
          <GalleryCard
            key={`${item.id}-${index}`}
            item={item}
            className={`h-64 shrink-0 md:h-80 ${item.wide ? "w-[420px] md:w-[520px]" : "w-72 md:w-88"} max-sm:w-64`}
          />
        ))}
      </div>
    </div>
  );
}

export default function GallerySection() {
  const { data, isLoading } = useGalleryList();
  const items = (data?.results ?? [])
    .filter((photo) => photo.is_active)
    .sort((a, b) => a.order - b.order)
    .map(toGalleryItem);
  if (!isLoading && items.length === 0) return null;

  const shouldUseCarousel = items.length > 4;
  const half = Math.ceil(items.length / 2);
  const firstRow = items.slice(0, half);
  const secondRow = items.slice(half);

  return (
    <section className="overflow-hidden  bg-white py-20">
      <div className="mb-10 flex items-baseline gap-5 px-4 md:px-10">
        <h2 className="font-serif text-4xl font-bold uppercase tracking-tight text-black">
          Kifaru Gallery
        </h2>
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-400">
          Archive 2026
        </span>
        <div className="hidden h-px flex-1 bg-zinc-100 md:block" />
      </div>
      {isLoading ? (
        <div className="grid gap-4 px-4 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))] md:px-10" role="status" aria-label="Loading gallery">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-64 animate-pulse rounded-md bg-zinc-200 md:h-80" />
          ))}
        </div>
      ) : shouldUseCarousel ? (
        <div className="space-y-4">
          <GalleryRow items={firstRow} />
          {secondRow.length > 0 ? <GalleryRow items={secondRow} reverse /> : null}
        </div>
      ) : (
        <StaticGallery items={items} />
      )}
    </section>
  );
}
