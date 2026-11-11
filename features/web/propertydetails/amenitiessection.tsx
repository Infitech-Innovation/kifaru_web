"use client";

import { ChefHat, BedDouble, Sofa, TreePine, Shield, CalendarCheck, Check, type LucideIcon } from "lucide-react";
import type { Amenities, AmenityItem } from "@/types/amenity.types";

const amenityIcons: Record<string, LucideIcon> = {
  kitchen: ChefHat,
  bedroom: BedDouble,
  livingroom: Sofa,
  outdoor: TreePine,
  security: Shield,
  services: CalendarCheck,
};

export default function AmenitiesSection({ amenities }: { amenities?: Amenities }) {
  const entries = Object.entries(amenities ?? {}).filter(([, items]) => items.length > 0);

  if (entries.length === 0) return null;

  const cards = entries.flatMap(([category, items]) => {
    if (entries.length === 1 && items.length > 4) {
      const midpoint = Math.ceil(items.length / 2);
      return [
        { category, items: items.slice(0, midpoint) },
        { category, items: items.slice(midpoint) },
      ];
    }
    return [{ category, items }];
  });
  const containerWidth = cards.length === 1
    ? "max-w-lg"
    : cards.length === 2
      ? "max-w-4xl"
      : cards.length === 3
        ? "max-w-5xl"
        : "";
  const cardWidth = cards.length === 1
    ? "w-full"
    : cards.length === 2
      ? "w-full md:w-[calc(50%-0.5rem)]"
      : "w-full md:w-[calc(50%-0.5rem)] lg:w-[calc((100%-2rem)/3)]";

  return (
    <section className="bg-[var(--kifaru-surface)] px-4 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
            Everything You Need
          </p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-[var(--kifaru-primary)]">
            Amenities & Services
          </h2>
        </div>

        <div className={`mx-auto flex flex-wrap justify-center gap-4 ${containerWidth}`}>
          {cards.map(({ category, items }, cardIndex) => (
            <article
              key={`${category}-${cardIndex}`}
              className={`rounded-lg border border-black/10 bg-white p-6 ${
                entries.length === 4 && cardIndex === 3 ? "w-full max-w-2xl" : cardWidth
              }`}
            >
              <h3 className="font-serif text-2xl font-semibold capitalize text-[var(--kifaru-primary)]">
                {category}
              </h3>
              <ul className="mt-5 space-y-3">
                {items.map((item: AmenityItem, index) => {
                  const Icon = amenityIcons[item.icon.toLowerCase()] ?? Check;

                  return (
                    <li
                      key={`${item.title}-${index}`}
                      className="flex items-center gap-3 text-sm text-[var(--kifaru-body)]"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--kifaru-accent)]/12 text-[var(--kifaru-accent)]">
                        <Icon className="h-4 w-4" />
                      </span>
                      {item.title}
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

