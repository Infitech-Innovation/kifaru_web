"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

const subHeadings = [
  "Where purpose, place, and people meet.",
  "Distinct destinations, united by one philosophy",
  "Where each property tells a story of place, culture, and intention",
  "Sustainable luxury without compromise",
  "A network of changemakers, creators, and leaders",
  "Peace of mind built into every detail",
  "Where each encounter leaves a lasting impression",
];

export default function HeroSection() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setIndex((current) => (current + 1) % subHeadings.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center overflow-hidden bg-black">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/images/hero-bg.webp"
        className="absolute inset-0 h-full w-full object-cover"
        aria-label="Background video of Kifaru Msambweni"
      >
        <source src="/videos/kifaruhero-720p.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-black/60" />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center">
        <h1 className="max-w-5xl font-serif text-5xl font-bold tracking-wide text-white md:text-6xl lg:text-7xl">
          Kifaru Impact Retreat
          <span className="mt-5 block min-h-[2.5em] text-2xl font-medium leading-snug text-[var(--kifaru-accent)] sm:min-h-[1.6em] md:text-3xl">
            {subHeadings[index]}
          </span>
        </h1>

        <div className="mt-12 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/property"
            className="rounded-md bg-[var(--kifaru-accent)] px-6 py-3 text-base font-semibold text-white shadow-lg shadow-black/20 transition-colors hover:bg-[color:color-mix(in_srgb,var(--kifaru-accent)_86%,black)]"
          >
            Explore Our Retreats
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3 text-base font-semibold text-[var(--kifaru-primary)] transition-colors hover:bg-[var(--kifaru-background)]"
          >
            Plan Your Stay <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
