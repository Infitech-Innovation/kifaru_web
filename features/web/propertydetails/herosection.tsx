"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { MapPin } from "lucide-react";
import type { Property } from "@/types/property.types";
import { FALLBACK_IMAGE_SRC, resolveImageSrc } from "@/hooks/resolveImage";
import Image from "next/image";

interface HeroCarouselProps {
  property: Property;
  onBook: () => void;
}

export default function HeroCarousel({ property, onBook }: HeroCarouselProps) {
  const [current, setCurrent] = useState(0);

  const slides = useMemo(() => {
    if (!property?.property_images?.length) {
      return [
        {
          image: property.background_image,
          location: property?.location || "",
          title: property?.name || "",
          tagline: property?.tagline || "",
        },
      ];
    }

    return property.property_images.map((image) => ({
      image: image.image,
      location: property.location,
      title: property.name,
      tagline: property.tagline,
    })).reverse();
  }, [property]);

  const visibleSlides = useMemo(() => slides.slice(0, 5), [slides]);

  const next = useCallback(() => {
    setCurrent((p) => (p + 1) % visibleSlides.length);
  }, [visibleSlides.length]);

  useEffect(() => {
    if (visibleSlides.length <= 1) return;

    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, visibleSlides.length]);

  const activeIndex =
    visibleSlides.length > 0 ? current % visibleSlides.length : 0;
  const slide = visibleSlides[activeIndex];

  if (!slide) return null;

  const handleBookingClick = () => {
    // redirect if property is msambweni
    const name = property.name?.trim().toLowerCase() || "";
    const location = property.location?.trim().toLowerCase() || "";

    // Check for keywords in name & location
    const isOceanKifaru =
      name.includes("ocean kifaru") || name.includes("msambweni");
    const isMsambweni =
      location.includes("msambweni") || location.includes("south coast");

    if (isOceanKifaru && isMsambweni) {
      window.location.assign("https://oneocean.co.ke/");
      return;
    }
    // redirect for netherland in season
    const inSeasonMonths = [3, 4, 5, 6, 7, 8]; // April (3) to September (8)
    const currentMonth = new Date().getMonth();

    const isOceanNetherlands =
      name.includes("ocean kifaru") || name.includes("north sea");
    const isNetherlands =
      location.includes("netherlands") || location.includes("cadzand");
    if (
      isOceanNetherlands &&
      isNetherlands &&
      inSeasonMonths.includes(currentMonth)
    ) {
      // Redirect to local partner for in-season
      window.location.assign(
        "https://www.villamer.nl/accommodaties/sincfal-28-cadzand",
      );
      return;
    }

    // Prefer the property packages; use the booking modal when none are available.
    const packagesSection = document.getElementById("packages");
    if (packagesSection) {
      packagesSection.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    onBook();
  };

  const location = property.location?.toLowerCase() ?? "";
  const description = property.location_description?.toLowerCase() ?? "";
  const name = property.name?.toLowerCase() ?? "";

  // ONLY Close the Gap HUB
  const isCloseTheGap =
    name.includes("close the gap") ||
    location.includes("close the gap") ||
    description.includes("tamarind hotel") ||
    description.includes("nyali bridge") ||
    description.includes("mombasa creek");

  return (
    <section className="relative w-full overflow-hidden h-[60vh] md:h-[80vh] lg:h-[100vh]">
      {visibleSlides.map((s, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
          style={{ opacity: i === activeIndex ? 1 : 0 }}
        >
          <Image
            fill
            unoptimized
            sizes="100vw"
            src={resolveImageSrc(s.image) ?? FALLBACK_IMAGE_SRC}
            alt={property.name}
            className="w-full h-full object-cover"
          />
        </div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/20" />

      <div className="absolute inset-0 flex items-center justify-center text-center px-6">
        <div key={activeIndex} className="animate-fade-up max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-6 text-white/80">
            <MapPin className="w-4 h-4" />
            <span className="text-xs sm:text-sm tracking-widest uppercase font-medium">
              {slide.location}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-white mb-6 tracking-tight leading-tight">
            {slide.title}
          </h1>

          {slide.tagline && (
            <p className="mx-auto mt-3 mb-10 max-w-2xl text-center text-base text-white/80 sm:text-lg md:text-xl">
              {slide.tagline}
            </p>
          )}

          <button
            onClick={!isCloseTheGap ? handleBookingClick : undefined}
            disabled={isCloseTheGap}
            className={`inline-flex items-center justify-center rounded-full mt-6 px-8 py-3 text-lg font-semibold transition
    ${
      isCloseTheGap
        ? "bg-accent text-white cursor-not-allowed"
        : "bg-white text-black hover:bg-white/90 cursor-pointer"
    }`}
          >
            {isCloseTheGap ? "Coming Soon ..." : "Book Now"}
          </button>
        </div>
      </div>

      {visibleSlides.length > 1 && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3">
          {visibleSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === activeIndex
                  ? "bg-white w-8"
                  : "bg-white/40 w-2 hover:bg-white/60"
              }`}
              aria-current={i === activeIndex ? "true" : undefined}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
