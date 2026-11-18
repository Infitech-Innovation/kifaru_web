"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { useRef } from "react";
import { FALLBACK_IMAGE_SRC, resolveImageSrc } from "@/hooks/resolveImage";
import type { Property } from "@/types/property.types";

interface ExploreMoreProps {
  properties: Property[];
  currentPropertyId: number;
}

export default function ExploreMore({ properties, currentPropertyId }: ExploreMoreProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const filteredProperties = properties.filter((property) => property.id !== currentPropertyId);

  function scrollProperties(direction: -1 | 1) {
    const container = containerRef.current;
    const card = container?.firstElementChild as HTMLElement | null;
    if (!container || !card) return;
    const gap = Number.parseFloat(window.getComputedStyle(container).columnGap) || 0;
    container.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: "smooth" });
  }

  if (filteredProperties.length === 0) return null;

  return (
    <section aria-labelledby="explore-heading" className="bg-[#f7f7f4] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6 sm:mb-10">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gray-500">Discover</span>
            <h2 id="explore-heading" className="mt-3 font-serif text-3xl leading-tight text-gray-900 sm:text-4xl md:text-5xl">
              Explore More Properties
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-500 sm:text-base">Find another place to make your own.</p>
          </div>
          {filteredProperties.length > 1 && (
            <div className="flex gap-2" aria-label="Property carousel controls">
              <button type="button" aria-label="Previous properties" aria-controls="explore-properties" onClick={() => scrollProperties(-1)} className="grid size-11 place-items-center rounded-full border border-gray-300 bg-white text-gray-700 transition hover:border-gray-900 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900">
                <ArrowLeft className="size-4" aria-hidden="true" />
              </button>
              <button type="button" aria-label="Next properties" aria-controls="explore-properties" onClick={() => scrollProperties(1)} className="grid size-11 place-items-center rounded-full border border-gray-900 bg-gray-900 text-white transition hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900">
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div id="explore-properties" ref={containerRef} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-6">
          {filteredProperties.map((property) => (
            <article key={property.id} className="w-[70%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]">
              <Link href={`/property/${encodeURIComponent(property.slug || String(property.id))}`} className="group flex h-full flex-col overflow-hidden rounded-lg bg-white ring-1 ring-black/5 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gray-900">
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-200">
                  <Image src={resolveImageSrc(property.background_image) ?? FALLBACK_IMAGE_SRC} alt={property.name} fill unoptimized sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 70vw" className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none" />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  {property.location && <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.1em] text-gray-500"><MapPin className="size-3.5 shrink-0" aria-hidden="true" />{property.location}</p>}
                  <h3 className="mt-2 font-serif text-2xl leading-tight text-gray-900">{property.name}</h3>
                  {(property.tagline || property.description) && <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-500">{property.tagline || property.description}</p>}
                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-gray-100 pt-5">
                    <div className="pt-5">{property.price && <><span className="text-lg font-semibold text-gray-900">€{property.price}</span><span className="text-xs text-gray-500"> / night</span></>}</div>
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-gray-900">View details <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" aria-hidden="true" /></span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
