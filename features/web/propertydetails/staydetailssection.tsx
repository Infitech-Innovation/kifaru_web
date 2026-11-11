"use client";

import { Users, BedDouble, Bath, Ruler } from "lucide-react";
import type { Property } from "@/types/property.types";

export default function StayDetails({ property }: { property: Property }) {
  const stats = [
    { icon: Users, label: "Guests", value: property.max_guests ?? 0 },
    { icon: BedDouble, label: "Bedrooms", value: property.bedrooms },
    { icon: Bath, label: "Bathrooms", value: property.bathrooms },
    { icon: Ruler, label: "Sq Meters", value: property.square_meters ?? 0 },
  ].filter((stat) => stat.value > 0);

  return (
    <section className="bg-white px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
            Your Stay
          </p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-[var(--kifaru-primary)]">
            The Experience
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          {stats.map(({ icon: Icon, label, value }) => (
            <article
              key={label}
              className="flex w-full flex-col items-center rounded-lg border border-black/10 bg-[var(--kifaru-surface)] p-6 text-center sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)]"
            >
              <Icon className="h-8 w-8 text-[var(--kifaru-accent)]" />
              <p className="mt-5 font-serif text-4xl font-semibold text-[var(--kifaru-primary)]">
                {value}
              </p>
              <p className="mt-1 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-body)]">
                {label}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

