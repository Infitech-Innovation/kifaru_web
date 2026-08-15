"use client";

import Image from "next/image";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { useCallback, useEffect } from "react";
import { testimonials } from "@/data/web-home";

export default function TestimonialsSection() {
  // const [index, setIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { align: "start", loop: true },
    [Autoplay({ delay: 7000, stopOnInteraction: false })],
  );
  // const visibleTestimonials = [0, 1, 2].map((offset) => {
  //   const testimonialIndex = (index + offset) % testimonials.length;

  //   return {
  //     testimonial: testimonials[testimonialIndex],
  //     index: testimonialIndex,
  //   };
  // });

  const updateSelectedTestimonial = useCallback(() => {
    if (!emblaApi) return;
    // setIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    emblaApi.on("select", updateSelectedTestimonial);
    emblaApi.on("reInit", updateSelectedTestimonial);

    return () => {
      emblaApi.off("select", updateSelectedTestimonial);
      emblaApi.off("reInit", updateSelectedTestimonial);
    };
  }, [emblaApi, updateSelectedTestimonial]);

  function previousTestimonial() {
    emblaApi?.scrollPrev();
  }

  function nextTestimonial() {
    emblaApi?.scrollNext();
  }

  return (
    <section className="bg-[var(--kifaru-surface)] px-4 py-20 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--kifaru-accent)]">
            Guest Experiences
          </p>
          <h2 className="font-serif text-3xl font-semibold leading-tight text-[var(--kifaru-primary)] md:text-4xl">
            Stories that stay with us.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[var(--kifaru-body)]">
            A few reflections from guests who came to Kifaru for rest, work,
            connection, and calm.
          </p>
        </div>

        <div className="relative mx-auto max-w-5xl">
          <div className="absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-black/10 md:block" />

          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex touch-pan-y">
              {testimonials.map((item, slideIndex) => (
                <article
                  key={`${item.author}-${slideIndex}`}
                  className="relative grid min-w-0 flex-[0_0_100%] gap-8 rounded-lg border border-black/10 bg-white p-5 shadow-sm md:grid-cols-[280px_1fr] md:p-8 lg:p-10"
                >
                  <div className="relative min-h-[300px] overflow-hidden rounded-md bg-black md:min-h-[360px]">
                    <Image
                      src={item.image}
                      alt={`${item.property} guest story`}
                      fill
                      sizes="(min-width: 768px) 280px, 100vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                    <div className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[var(--kifaru-primary)]">
                      {String(slideIndex + 1).padStart(2, "0")} /{" "}
                      {String(testimonials.length).padStart(2, "0")}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between py-1">
                    <div>
                      <Quote
                        className="mb-6 h-9 w-9 text-[var(--kifaru-accent)]"
                        strokeWidth={1.6}
                      />
                      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kifaru-accent)]">
                        {item.property}
                      </p>
                      <blockquote className="font-serif text-2xl leading-snug text-[var(--kifaru-primary)] md:text-3xl">
                        &quot;{item.quote}&quot;
                      </blockquote>
                    </div>

                    <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-black/10 pt-6">
                      <div>
                        <p className="font-serif text-xl font-semibold text-[var(--kifaru-primary)]">
                          {item.author}
                        </p>
                        <p className="mt-1 text-sm text-[var(--kifaru-body)]">
                          {item.location}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="Previous testimonial"
                          onClick={previousTestimonial}
                          className="grid h-10 w-10 place-items-center rounded-md border border-black/10 bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-primary)] hover:text-white"
                        >
                          <ArrowLeft size={18} />
                        </button>
                        <button
                          type="button"
                          aria-label="Next testimonial"
                          onClick={nextTestimonial}
                          className="grid h-10 w-10 place-items-center rounded-md border border-black/10 bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-primary)] hover:text-white"
                        >
                          <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* <div className="mt-6 grid gap-3 md:grid-cols-3">
            {visibleTestimonials.map(({ testimonial: item, index: itemIndex }) => (
              <button
                key={item.author}
                type="button"
                onClick={() => emblaApi?.scrollTo(itemIndex)}
                className={[
                  "rounded-md border p-4 text-left transition duration-300",
                  itemIndex === index
                    ? "border-[var(--kifaru-accent)] bg-white shadow-sm"
                    : "border-black/10 bg-white/60 hover:bg-white",
                ].join(" ")}
              >
                <p className="font-serif text-base font-semibold text-[var(--kifaru-primary)]">
                  {item.author}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--kifaru-body)]">
                  {item.property}
                </p>
              </button>
            ))}
          </div> */}
        </div>
      </div>
    </section>
  );
}
