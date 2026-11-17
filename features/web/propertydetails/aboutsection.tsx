"use client";

import Image from "next/image";
import { FALLBACK_IMAGE_SRC, resolveImageSrc } from "@/hooks/resolveImage";
import { useInView } from "@/hooks/useInView";
import type { Property } from "@/types/property.types";

export default function AboutSection({ property }: { property: Property }) {
  const { ref, isInView } = useInView();
  if (!property.description) return null;
  return (
    <section className="relative overflow-hidden bg-background py-16 px-4 md:px-12 lg:px-16" ref={ref}>
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        <div className={`space-y-6 transition-all duration-1000 ease-out motion-reduce:transition-none ${isInView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"}`}>
          <span className="text-sm font-medium tracking-widest uppercase text-muted-foreground">About the Property</span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl text-primary leading-tight">{property.name}</h2>
          <div className="space-y-4 text-muted-foreground text-lg leading-relaxed"><p>{property.description}</p><p>{property.location_description}</p></div>
        </div>
        <div className={`relative h-[400px] md:h-[500px] lg:h-[600px] transition-all duration-1000 ease-out motion-reduce:transition-none ${isInView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-10"}`}>
          <Image src={resolveImageSrc(property.background_image || property.highlights?.[0]?.image) ?? FALLBACK_IMAGE_SRC} alt={property.name} fill unoptimized sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover rounded-3xl shadow-2xl" />
        </div>
      </div>
    </section>
  );
}
