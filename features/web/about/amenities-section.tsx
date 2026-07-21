"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { amenityItems } from "@/data/web-about";

export default function AmenitiesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeAmenity = amenityItems[activeIndex];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % amenityItems.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  function previousAmenity() {
    setActiveIndex((current) =>
      current === 0 ? amenityItems.length - 1 : current - 1,
    );
  }

  function nextAmenity() {
    setActiveIndex((current) => (current + 1) % amenityItems.length);
  }

  return (
    <section className="bg-[var(--kifaru-surface)] px-4 py-20 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 grid gap-6 lg:grid-cols-[0.72fr_1fr] lg:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--kifaru-accent)]">
              Amenities & Features
            </p>
            <h2 className="font-serif text-4xl font-semibold leading-tight text-[var(--kifaru-primary)] md:text-5xl">
              Designed for comfort, culture, and unforgettable experiences.
            </h2>
          </div>
          <p className="max-w-2xl text-lg leading-8 text-[var(--kifaru-body)] lg:justify-self-end">
            Kifaru blends practical hospitality with local texture: spaces to
            work, places to rest, and experiences that connect guests to the
            coast, culture, and community around them.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.18fr_0.82fr] lg:items-stretch">
          <div className="relative min-h-[520px] overflow-hidden rounded-lg bg-black shadow-xl max-md:min-h-[420px] max-sm:min-h-[360px]">
            {amenityItems.map((item, index) => (
              <Image
                key={item.image}
                src={item.image}
                alt={item.title}
                fill
                sizes="(min-width: 1024px) 65vw, 100vw"
                priority={index === 0}
                className={[
                  "object-cover transition-opacity duration-700",
                  activeIndex === index ? "opacity-100" : "opacity-0",
                ].join(" ")}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
              <div className="mb-4 inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(amenityItems.length).padStart(2, "0")}
              </div>
              <h3 className="max-w-2xl font-serif text-4xl font-semibold leading-tight text-white md:text-5xl">
                {activeAmenity.title}
              </h3>
              <p className="mt-3 max-w-xl text-base leading-7 text-white/85">
                {activeAmenity.description}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6">
            <div className="divide-y divide-black/10 border-y border-black/10">
              {amenityItems.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className="group grid w-full grid-cols-[48px_1fr] gap-4 py-5 text-left"
                >
                  <span
                    className={[
                      "grid h-12 w-12 place-items-center rounded-md border text-sm font-semibold transition",
                      activeIndex === index
                        ? "border-[var(--kifaru-primary)] bg-[var(--kifaru-primary)] text-white"
                        : "border-black/10 bg-white text-[var(--kifaru-body)] group-hover:border-[var(--kifaru-accent)] group-hover:text-[var(--kifaru-primary)]",
                    ].join(" ")}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block font-serif text-xl font-semibold text-[var(--kifaru-primary)]">
                      {item.title}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm leading-6 text-[var(--kifaru-body)]">
                      {item.description}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {amenityItems.map((item, index) => (
                  <button
                    key={item.title}
                    type="button"
                    aria-label={`Show ${item.title}`}
                    onClick={() => setActiveIndex(index)}
                    className={[
                      "h-2 rounded-full transition-all",
                      activeIndex === index
                        ? "w-8 bg-[var(--kifaru-primary)]"
                        : "w-2 bg-black/25 hover:bg-black/45",
                    ].join(" ")}
                  />
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Previous amenity"
                  onClick={previousAmenity}
                  className="grid h-11 w-11 place-items-center rounded-md border border-black/10 bg-white text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-primary)] hover:text-white"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Next amenity"
                  onClick={nextAmenity}
                  className="grid h-11 w-11 place-items-center rounded-md border border-black/10 bg-white text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-primary)] hover:text-white"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
