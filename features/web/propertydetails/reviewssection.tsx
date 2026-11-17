"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import type { PropertyReview } from "@/types/review.types";
import { FALLBACK_IMAGE_SRC, resolveImageSrc as imageSrc } from "@/hooks/resolveImage";

export default function ReviewsSection({ reviews }: { reviews: PropertyReview[] }) {
  if (reviews.length === 0) return null;

  return (
    <section className="bg-[var(--kifaru-surface)] px-4 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
            Testimonials
          </p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-[var(--kifaru-primary)]">
            Guest Reviews
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {reviews.slice(0, 3).map((review) => (
            <article key={review.id} className="rounded-lg border border-black/10 bg-white p-6">
              <div className="flex gap-1 text-[var(--kifaru-accent)]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    className={[
                      "h-4 w-4",
                      index < review.rating ? "fill-current" : "text-black/15",
                    ].join(" ")}
                  />
                ))}
              </div>
              <p className="mt-5 text-sm leading-7 text-[var(--kifaru-body)]">
                &quot;{review.comment}&quot;
              </p>
              <div className="mt-6 flex items-center gap-3 border-t border-black/10 pt-5">
                <div className="relative h-11 w-11 overflow-hidden rounded-full bg-black/10">
                  <Image
                unoptimized
                    src={imageSrc(review.avatar) ?? FALLBACK_IMAGE_SRC}
                    alt={review.reviewer_name}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="font-semibold text-[var(--kifaru-primary)]">
                    {review.reviewer_name}
                  </p>
                  <p className="text-xs uppercase tracking-[0.14em] text-[var(--kifaru-body)]">
                    {review.country}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

