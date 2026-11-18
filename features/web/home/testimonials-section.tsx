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
    image: review.avatar || "",
  }));

type Testimonial = ReturnType<typeof mapReviewsToTestimonials>[number];

function TestimonialCard({ quote, author, location, property, image }: Testimonial) {
  const [imageFailed, setImageFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);
  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(author)}&background=random&size=128`;
  const avatar = image && !imageFailed ? image : fallbackAvatar;

  return (
    <article className="group relative isolate mx-auto h-full w-full max-w-5xl rounded-2xl border border-border/50 bg-card px-5 py-10 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none sm:px-8 md:min-h-60 md:px-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-amber-500/30 via-orange-400/20 to-transparent opacity-30 blur-3xl" />
      <div className="relative z-10 md:pr-64">
        <Quote className="mb-5 h-8 w-8 text-black/60 sm:h-10 sm:w-10" strokeWidth={1.5} aria-hidden="true" />
        {property && <span className="mb-3 inline-block text-base font-medium text-accent">{property}</span>}
        <blockquote className="mb-8 text-base leading-relaxed text-foreground/90 sm:text-lg md:text-xl">
          &ldquo;{quote}&rdquo;
        </blockquote>
        <div className="flex items-center gap-4 border-t border-border/40 pt-4">
          <div className="relative shrink-0">
            <div className="relative grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-muted text-lg font-semibold text-foreground ring-2 ring-accent/40 transition-all duration-700 group-hover:ring-accent/80 sm:h-14 sm:w-14">
              {fallbackFailed ? author.trim().charAt(0).toUpperCase() : (
                <Image src={avatar} alt={author} fill unoptimized sizes="56px" className="object-cover" onError={() => image && !imageFailed ? setImageFailed(true) : setFallbackFailed(true)} />
              )}
            </div>
            <div aria-hidden="true" className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-md sm:h-5 sm:w-5"><span className="text-[10px] font-bold sm:text-xs">✓</span></div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-serif font-semibold leading-tight text-foreground">{author}</p>
            <p className="truncate text-sm text-muted-foreground">{location}</p>
          </div>
        </div>
      </div>
      <div className="mt-6 hidden sm:block md:absolute md:-top-16 md:right-6 md:mt-0">
        <div className="relative h-48 w-40 overflow-hidden rounded-lg border border-border shadow-sm md:h-72 md:w-52">
          <Image src="/images/testimonial-float.webp" alt="Kifaru property highlight" fill sizes="(min-width: 768px) 208px, 160px" className="object-cover" />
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
              className="w-full min-w-full shrink-0 px-2 pb-2 md:pt-16"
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
            <div className="mx-auto max-w-5xl md:pt-16">
              <div aria-hidden="true" className="relative rounded-2xl border border-border/50 bg-card px-5 py-10 shadow-sm motion-safe:animate-pulse sm:px-8 md:min-h-60 md:px-16">
                <div className="space-y-4 md:pr-64">
                  <div className="h-10 w-10 rounded bg-border/60" />
                  <div className="h-4 w-32 rounded bg-border/60" />
                  <div className="h-6 w-full rounded bg-border/60" />
                  <div className="h-6 w-4/5 rounded bg-border/60" />
                  <div className="flex items-center gap-4 border-t border-border pt-4"><div className="h-12 w-12 rounded-full bg-border/60" /><div className="space-y-2"><div className="h-4 w-32 rounded bg-border/60" /><div className="h-3 w-20 rounded bg-border/60" /></div></div>
                </div>
                <div className="mt-6 hidden h-48 w-40 rounded-lg bg-border/60 sm:block md:absolute md:-top-16 md:right-6 md:mt-0 md:h-72 md:w-52" />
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
