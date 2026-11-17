"use client";

import Image from "next/image";
import { Quote } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReviews } from "@/hooks/useProperty";
import type { PropertyReview } from "@/types/review.types";

const SLIDE_DURATION = 6000;
const TRANSITION_DURATION = 700;

const mapReviewsToTestimonials = (reviews: PropertyReview[]) =>
  reviews.slice(0, 10).map((review) => ({
    id: review.id,
    quote: review.comment,
    author: review.reviewer_name,
    location: review.country || "Guest",
    property: review.property_name,
    image: review.avatar || "/images/testimonial-float.webp",
  }));

type Testimonial = ReturnType<typeof mapReviewsToTestimonials>[number];

function TestimonialCard({ quote, author, location, property, image }: Testimonial) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="mx-auto grid h-full max-w-5xl gap-8 rounded-lg border border-border bg-card p-5 shadow-sm md:grid-cols-[280px_1fr] md:p-8 lg:p-10">
      <div className="relative min-h-[300px] overflow-hidden rounded-md bg-muted md:min-h-[360px]">
        <Image
          src={imageFailed ? "/images/testimonial-float.webp" : image}
          alt={author}
          fill
          unoptimized
          sizes="(min-width: 768px) 280px, 100vw"
          onError={() => setImageFailed(true)}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
      </div>
      <div className="flex flex-col justify-between py-1">
        <div className="flex flex-col gap-4">
          <Quote className="h-9 w-9 text-accent" strokeWidth={1.6} aria-hidden="true" />
          {property && (
            <p className="text-2xl font-semibold tracking-[0.2em] text-accent">{property}</p>
          )}
          <blockquote className="font-serif text-md leading-snug text-foreground md:text-xl">
            &ldquo;{quote}&rdquo;
          </blockquote>
        </div>
        <div className="mt-10 flex flex-col gap-1 border-t border-border pt-6">
          <p className="font-serif text-xl font-semibold text-foreground">{author}</p>
          <p className="text-sm text-muted-foreground">{location}</p>
        </div>
      </div>
    </article>
  );
}

function ReviewSlider({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const slides = useMemo(() => [...testimonials, ...testimonials], [testimonials]);

  useEffect(() => {
    if (testimonials.length <= 1) return;
    const interval = window.setInterval(() => {
      setIndex((previous) => previous + 1);
    }, SLIDE_DURATION);
    return () => window.clearInterval(interval);
  }, [testimonials.length]);

  useEffect(() => {
    if (index !== testimonials.length) return;
    const timeout = window.setTimeout(() => {
      const track = trackRef.current;
      if (track) {
        track.style.transition = "none";
        track.style.transform = "translateX(0)";
        // Commit the identical first slide before restoring the transition.
        track.getBoundingClientRect();
        track.style.transition = "";
      }
      setIndex(0);
    }, TRANSITION_DURATION);
    return () => window.clearTimeout(timeout);
  }, [index, testimonials.length]);

  return (
    <>
      <div className="relative w-full overflow-hidden" aria-roledescription="carousel" aria-label="Guest testimonials">
        <div
          ref={trackRef}
          className="flex transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((testimonial, slideIndex) => (
            <div
              key={`${testimonial.id}-${slideIndex}`}
              className="w-full min-w-full shrink-0 px-2"
              aria-hidden={slideIndex !== index}
            >
              <TestimonialCard key={`${testimonial.id}-${testimonial.image}`} {...testimonial} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-10 flex justify-center gap-2" aria-hidden="true">
        {testimonials.map((testimonial, slideIndex) => (
          <span
            key={testimonial.id}
            className={`h-1 w-1 rounded-full transition-all duration-500 ${
              slideIndex === index % testimonials.length ? "bg-black" : "bg-black/20"
            }`}
          />
        ))}
      </div>
    </>
  );
}

export default function TestimonialsSection() {
  const { useGetReviews } = useReviews();
  const { data, isLoading, isError, refetch } = useGetReviews();
  const testimonials = useMemo(() => mapReviewsToTestimonials(data?.results ?? []), [data]);

  useEffect(() => {
    const interval = window.setInterval(() => void refetch(), 30000);
    return () => window.clearInterval(interval);
  }, [refetch]);

  if (!isLoading && !isError && testimonials.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-background px-4 py-24">
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-16 flex flex-col items-center gap-4 text-center">
          <span className="inline-block text-sm font-medium uppercase tracking-widest text-black">
            Guest Experiences
          </span>
          <h2 className="font-serif text-3xl font-semibold text-foreground md:text-4xl lg:text-5xl">
            Stories from Our Guests
          </h2>
        </div>
        {isLoading ? (
          <div role="status" aria-label="Loading guest reviews" aria-busy="true">
            <div aria-hidden="true" className="mx-auto grid max-w-5xl gap-8 rounded-lg border border-border bg-card p-5 motion-safe:animate-pulse md:grid-cols-[280px_1fr] md:p-8 lg:p-10">
              <div className="min-h-[300px] rounded-md bg-border/60 md:min-h-[360px]" />
              <div className="flex flex-col justify-between gap-10 py-1">
                <div className="flex flex-col gap-4">
                  <div className="h-9 w-9 rounded bg-border/60" />
                  <div className="h-4 w-32 rounded bg-border/60" />
                  <div className="h-6 w-full rounded bg-border/60" />
                  <div className="h-6 w-5/6 rounded bg-border/60" />
                  <div className="h-6 w-2/3 rounded bg-border/60" />
                </div>
                <div className="flex flex-col gap-3 border-t border-border pt-6">
                  <div className="h-6 w-40 rounded bg-border/60" />
                  <div className="h-4 w-24 rounded bg-border/60" />
                </div>
              </div>
            </div>
          </div>
        ) : testimonials.length > 0 ? (
          <ReviewSlider key={testimonials.map((testimonial) => testimonial.id).join("-")} testimonials={testimonials} />
        ) : !isError ? (
          <div className="mx-auto max-w-3xl rounded-lg border border-border bg-card px-6 py-12 text-center shadow-sm">
            <Quote className="mx-auto h-8 w-8 text-accent" aria-hidden="true" />
            <p className="mt-4 font-serif text-xl font-semibold text-foreground">
              Guest stories are on their way
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              There are no guest reviews to share just yet. Check back soon.
            </p>
          </div>
        ) : (
          <div role="alert" className="text-center text-muted-foreground">
            <p>We could not load guest reviews. Please try again.</p>
            <button type="button" onClick={() => void refetch()} className="mt-4 rounded-md bg-primary px-4 py-2 text-primary-foreground">
              Try again
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
