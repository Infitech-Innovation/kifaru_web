"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BedDouble, Compass, MapPin, Sparkles } from "lucide-react";
import { useState } from "react";
import { homeProperties } from "@/data/web-home";

const propertyNotes = [
  {
    label: "Best For",
    values: [
      "Ocean focus",
      "Private reset",
      "Impact travel",
      "Garden stays",
      "Culture trips",
      "Group retreats",
      "Wellness reset",
      "Coastal access",
    ],
  },
  {
    label: "Mood",
    values: [
      "Coastal calm",
      "Slow luxury",
      "Connected base",
      "Lush privacy",
      "Heritage charm",
      "Poolside ease",
      "Quiet renewal",
      "Bright escape",
    ],
  },
  {
    label: "Support",
    values: [
      "Concierge",
      "On-site care",
      "Local access",
      "Private hosting",
      "Cultural guide",
      "Family support",
      "Wellness care",
      "Mobility help",
    ],
  },
];

export default function PropertyPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeProperty = homeProperties[activeIndex];

  return (
    <main className="min-h-screen bg-[var(--kifaru-surface)]">
      <section className="relative overflow-hidden bg-black">
        <Image
          src={activeProperty.images[0] ?? activeProperty.image}
          alt={activeProperty.name}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-70 transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--kifaru-surface)]" />

        <div className="relative z-10 mx-auto grid min-h-[72vh] max-w-6xl items-end gap-10 px-4 pb-14 pt-24 lg:grid-cols-[1fr_390px]">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.26em] text-[var(--kifaru-accent)]">
              <Compass className="h-4 w-4" />
              Kifaru Destinations
            </p>
            <h1 className="font-serif text-5xl font-bold leading-tight text-white md:text-7xl">
              Choose the setting for your next reset.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/85 md:text-xl">
              Explore Kifaru properties shaped for thoughtful stays, productive
              retreats, and quiet coastal reconnection.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-20">
        <div className="mb-8 rounded-lg border border-black/10 bg-white p-4 shadow-xl shadow-black/5">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--kifaru-accent)]">
                Select Property
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold text-[var(--kifaru-primary)]">
                Retreat Map
              </p>
            </div>
            <span className="rounded-full bg-[var(--kifaru-surface)] px-3 py-1 text-xs font-semibold text-[var(--kifaru-body)]">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(homeProperties.length).padStart(2, "0")}
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {homeProperties.map((property, index) => {
              const isActive = activeIndex === index;

              return (
                <button
                  key={property.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={[
                    "group overflow-hidden rounded-lg border text-left transition duration-300",
                    isActive
                      ? "border-[var(--kifaru-primary)] bg-[var(--kifaru-primary)] text-white shadow-lg"
                      : "border-black/10 bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)] hover:-translate-y-0.5 hover:border-[var(--kifaru-accent)]/60 hover:bg-white hover:shadow-md",
                  ].join(" ")}
                >
                  <span className="grid grid-cols-[96px_1fr]">
                    <span className="relative min-h-[118px] overflow-hidden bg-black">
                      <Image
                        src={property.image}
                        alt={property.name}
                        fill
                        sizes="120px"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-black/10" />
                    </span>

                    <span className="flex min-w-0 flex-col justify-between p-4">
                      <span>
                        <span className="mb-2 flex items-center justify-between gap-3">
                          <span
                            className={[
                              "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
                              isActive
                                ? "bg-white/10 text-[var(--kifaru-accent)]"
                                : "bg-white text-[var(--kifaru-body)]",
                            ].join(" ")}
                          >
                            {isActive ? "Selected" : "Explore"}
                          </span>
                          <span className="font-serif text-2xl leading-none text-[var(--kifaru-accent)]/80">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </span>
                        <span className="block font-serif text-xl font-semibold leading-tight">
                          {property.name}
                        </span>
                      </span>

                      <span
                        className={[
                          "mt-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em]",
                          isActive ? "text-white/65" : "text-[var(--kifaru-body)]",
                        ].join(" ")}
                      >
                        <MapPin className="h-3.5 w-3.5 text-[var(--kifaru-accent)]" />
                        {property.location}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-8">
          <article className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-xl shadow-black/5">
            <div className="grid gap-0 lg:grid-cols-[1.08fr_0.92fr]">
              <div className="relative min-h-[460px] overflow-hidden bg-black max-sm:min-h-[340px]">
                {activeProperty.images.map((image, imageIndex) => (
                  <Image
                    key={`${activeProperty.slug}-${image}-${imageIndex}`}
                    src={image}
                    alt={activeProperty.name}
                    fill
                    sizes="(min-width: 1024px) 620px, 100vw"
                    className={[
                      "object-cover transition-opacity duration-700",
                      imageIndex === 0 ? "opacity-100" : "opacity-0",
                    ].join(" ")}
                  />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute left-5 top-5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                  Kifaru Collection
                </div>
                <div className="absolute bottom-5 left-5 right-5">
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-white/85">
                    <MapPin className="h-4 w-4 text-[var(--kifaru-accent)]" />
                    {activeProperty.location}, {activeProperty.country}
                  </p>
                  <h2 className="font-serif text-4xl font-semibold leading-tight text-white md:text-5xl">
                    {activeProperty.name}
                  </h2>
                </div>
              </div>

              <div className="flex flex-col justify-between p-6 md:p-8">
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
                    Featured Property
                  </p>
                  <p className="text-lg leading-8 text-[var(--kifaru-body)]">
                    {activeProperty.description}
                  </p>
                </div>

                <div className="mt-8 grid gap-3">
                  {propertyNotes.map((note, noteIndex) => (
                    <div
                      key={note.label}
                      className="rounded-md border border-black/10 bg-[var(--kifaru-surface)] p-4"
                    >
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--kifaru-body)]">
                        {note.label}
                      </span>
                      <p className="mt-1 font-serif text-2xl font-semibold text-[var(--kifaru-primary)]">
                        {note.values[activeIndex] ?? note.values[noteIndex]}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--kifaru-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[color:color-mix(in_srgb,var(--kifaru-primary)_84%,var(--kifaru-accent))]"
                  >
                    Plan This Stay <ArrowRight size={17} />
                  </Link>
                  <Link
                    href={`/property/${activeProperty.slug}`}
                    className="inline-flex items-center justify-center rounded-md border border-black/10 px-5 py-3 text-sm font-semibold text-[var(--kifaru-primary)] transition hover:border-[var(--kifaru-accent)]"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          </article>

          <div className="grid gap-4 md:grid-cols-3">
            {activeProperty.images.map((image, index) => (
              <div
                key={`${activeProperty.slug}-gallery-${image}-${index}`}
                className="group relative min-h-72 overflow-hidden rounded-lg bg-black shadow-sm"
              >
                <Image
                  src={image}
                  alt={`${activeProperty.name} view ${index + 1}`}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                <div className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[var(--kifaru-primary)] opacity-0 transition duration-300 group-hover:opacity-100">
                  View {index + 1}
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "Curated Experience",
                body: "Each stay is matched with the guest's purpose, pace, and preferred level of support.",
              },
              {
                icon: BedDouble,
                title: "Comfort Standard",
                body: "Reliable essentials, beautiful settings, and quiet care across every Kifaru location.",
              },
              {
                icon: Compass,
                title: "Local Access",
                body: "Trusted guidance for movement, culture, dining, and meaningful connection.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <article
                key={title}
                className="group rounded-lg border border-black/10 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[var(--kifaru-accent)]/50 hover:shadow-xl"
              >
                <div className="mb-6 flex items-center justify-between border-b border-black/10 pb-5">
                  <div className="grid h-12 w-12 place-items-center rounded-md bg-[var(--kifaru-primary)] text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-[var(--kifaru-accent)] opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100" />
                </div>
                <h3 className="text-xl font-semibold text-[var(--kifaru-primary)]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--kifaru-body)]">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
