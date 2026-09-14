"use client";

import Image from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import {
  ArrowRight,
  Bath,
  BedDouble,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  ChefHat,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Shield,
  Sofa,
  Star,
  TreePine,
  Users,
  Ruler,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Amenities, AmenityItem } from "@/types/amenity.types";
import type { Property, PropertyImage, PricingOption } from "@/types/property.types";
import type { PropertyReview } from "@/data/property-details";
import PropertyBookingModal from "./bookingmodal";

type PropertyDetailsPageProps = {
  property: Property;
  reviews: PropertyReview[];
  relatedProperties: Property[];
};

const amenityIcons: Record<string, LucideIcon> = {
  kitchen: ChefHat,
  bedroom: BedDouble,
  livingroom: Sofa,
  outdoor: TreePine,
  security: Shield,
  services: CalendarCheck,
};

function imageSrc(image: File | string | null | undefined, fallback = "/images/hero-bg.webp") {
  return typeof image === "string" && image.length > 0 ? image : fallback;
}

function formatLabel(value: string) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function buildAvailableDates(days = 90) {
  const dates: string[] = [];
  const today = new Date();

  for (let index = 1; index <= days; index += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    dates.push(date.toISOString().slice(0, 10));
  }

  return dates;
}

function HeroSection({ property }: { property: Property }) {
  const slides = useMemo(() => {
    const images =
      property.property_images.length > 0
        ? property.property_images
        : [{ image: property.background_image, category: "outdoor", order: 1 }];

    return images.slice(0, 5).map((item) => imageSrc(item.image));
  }, [property.background_image, property.property_images]);

  const [current, setCurrent] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { align: "start", loop: slides.length > 1 },
    [Autoplay({ delay: 6500, stopOnInteraction: false })],
  );

  const updateSelectedSlide = useCallback(() => {
    if (!emblaApi) return;
    setCurrent(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    emblaApi.on("select", updateSelectedSlide);
    emblaApi.on("reInit", updateSelectedSlide);

    return () => {
      emblaApi.off("select", updateSelectedSlide);
      emblaApi.off("reInit", updateSelectedSlide);
    };
  }, [emblaApi, updateSelectedSlide]);

  const nextSlide = () => {
    emblaApi?.scrollNext();
  };

  const previousSlide = () => {
    emblaApi?.scrollPrev();
  };

  return (
    <section className="relative min-h-[86vh] overflow-hidden bg-black">
      <div className="absolute inset-0 overflow-hidden" ref={emblaRef}>
        <div className="flex h-full touch-pan-y">
          {slides.map((slide, index) => (
            <div
              key={`${slide}-${index}`}
              className="relative min-w-0 flex-[0_0_100%]"
            >
              <Image
                src={slide}
                alt={property.name}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-transparent to-black/20" />

      <div className="relative z-10 mx-auto flex min-h-[86vh] max-w-6xl items-end px-4 pb-16 pt-28">
        <div className="max-w-3xl">
          <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--kifaru-accent)]">
            <MapPin className="h-4 w-4" />
            {property.location}, {property.country}
          </p>
          <h1 className="font-serif text-5xl font-bold leading-tight text-white md:text-7xl">
            {property.name}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/82 md:text-xl">
            {property.tagline}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/90"
            >
              Book Now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#packages"
              className="inline-flex items-center justify-center rounded-md border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              View Packages
            </Link>
          </div>
        </div>
      </div>

      {slides.length > 1 ? (
        <div className="absolute bottom-8 right-4 z-20 flex items-center gap-2 md:right-10">
          <div className="mr-2 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            {String(current + 1).padStart(2, "0")} /{" "}
            {String(slides.length).padStart(2, "0")}
          </div>
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous image"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next image"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      ) : null}
    </section>
  );
}

function AboutSection({ property }: { property: Property }) {
  return (
    <section className="bg-white px-4 py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
            About the Property
          </p>
          <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-[var(--kifaru-primary)] md:text-5xl">
            A stay shaped around place, privacy, and ease.
          </h2>
          <div className="mt-6 space-y-4 text-base leading-8 text-[var(--kifaru-body)] md:text-lg">
            <p>{property.description}</p>
            <p>{property.location_description}</p>
          </div>
        </div>

        <div className="relative min-h-[430px] overflow-hidden rounded-lg bg-black shadow-2xl shadow-black/10 md:min-h-[560px]">
          <Image
            src={imageSrc(property.background_image)}
            alt={property.name}
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 rounded-md border border-white/20 bg-white/10 p-4 text-white backdrop-blur">
            <p className="text-xs uppercase tracking-[0.18em] text-white/65">
              Location
            </p>
            <p className="mt-1 font-serif text-2xl">{property.location}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function HighlightsSection({ property }: { property: Property }) {
  if (property.highlights.length === 0) return null;

  return (
    <section className="bg-[var(--kifaru-surface)] px-4 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
              Discover
            </p>
            <h2 className="mt-3 font-serif text-4xl font-semibold text-[var(--kifaru-primary)]">
              Property Highlights
            </h2>
          </div>
          <p className="max-w-lg text-sm leading-6 text-[var(--kifaru-body)]">
            The details guests notice first: light, texture, privacy, and the
            soft practical care behind the stay.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {property.highlights.map((highlight, index) => (
            <article
              key={`${highlight.title}-${index}`}
              className="group relative min-h-[330px] overflow-hidden rounded-lg bg-black"
            >
              <Image
                src={imageSrc(highlight.image)}
                alt={highlight.title}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <h3 className="absolute bottom-5 left-5 right-5 font-serif text-2xl font-semibold text-white">
                {highlight.title}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function StayDetails({ property }: { property: Property }) {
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

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ icon: Icon, label, value }) => (
            <article
              key={label}
              className="rounded-lg border border-black/10 bg-[var(--kifaru-surface)] p-6"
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

function AmenitiesSection({ amenities }: { amenities?: Amenities }) {
  const entries = Object.entries(amenities ?? {});

  if (entries.length === 0) return null;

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

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {entries.map(([category, items]) => (
            <article key={category} className="rounded-lg border border-black/10 bg-white p-6">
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

function GallerySection({ gallery }: { gallery: PropertyImage[] }) {
  const ordered = [...gallery].sort((a, b) => a.order - b.order);

  if (ordered.length === 0) return null;

  return (
    <section className="bg-white px-4 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
            Visual Tour
          </p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-[var(--kifaru-primary)]">
            Gallery
          </h2>
        </div>

        <div className="grid auto-rows-[230px] gap-4 md:grid-cols-4">
          {ordered.map((photo, index) => (
            <div
              key={`${imageSrc(photo.image)}-${index}`}
              className={[
                "group relative overflow-hidden rounded-lg bg-black",
                index === 0 ? "md:col-span-2 md:row-span-2" : "",
                index === 3 ? "md:col-span-2" : "",
              ].join(" ")}
            >
              <Image
                src={imageSrc(photo.image)}
                alt={`${photo.category} view ${index + 1}`}
                fill
                sizes="(min-width: 768px) 25vw, 100vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReviewsSection({ reviews }: { reviews: PropertyReview[] }) {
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
                    src={review.avatar}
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

function PackagesSection({
  property,
  onReserve,
}: {
  property: Property;
  onReserve: (option: PricingOption) => void;
}) {
  if (property.pricing_options.length === 0) return null;

  return (
    <section
      id="packages"
      className="relative overflow-hidden bg-white px-4 py-16 md:py-24"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[var(--kifaru-surface)]" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-10 grid gap-5 rounded-lg border border-black/10 bg-white p-6 shadow-xl shadow-black/5 md:grid-cols-[1fr_0.7fr] md:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
              Choose Your Stay
            </p>
            <h2 className="mt-3 font-serif text-4xl font-semibold text-[var(--kifaru-primary)] md:text-5xl">
              Property Packages
            </h2>
          </div>
          <p className="self-end text-sm leading-7 text-[var(--kifaru-body)]">
            Pick the stay format that matches your trip. Each package keeps the
            Kifaru essentials intact: clear pricing, responsive care, and local
            guidance from arrival to checkout.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {property.pricing_options.map((option, index) => {
            const isFeatured = index === 0;
            const packageBenefits = [
              option.includes_breakfast
                ? "Breakfast included"
                : "Breakfast available on request",
              option.includes_fullboard
                ? "Full board included"
                : "Private dining support",
              "Dedicated guest desk",
              "Local arrival guidance",
            ];

            return (
              <article
                key={option.id}
                className={[
                  "relative flex min-h-[430px] flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl",
                  isFeatured
                    ? "border-[var(--kifaru-primary)]"
                    : "border-black/10",
                ].join(" ")}
              >
                {isFeatured ? (
                  <div className="absolute right-5 top-5 z-10 rounded-full bg-[var(--kifaru-accent)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
                    Signature
                  </div>
                ) : null}

                <div
                  className={[
                    "p-6 md:p-7",
                    isFeatured
                      ? "bg-[var(--kifaru-primary)] text-white"
                      : "bg-[var(--kifaru-surface)] text-[var(--kifaru-primary)]",
                  ].join(" ")}
                >
                  <p
                    className={[
                      "text-xs font-semibold uppercase tracking-[0.18em]",
                      isFeatured
                        ? "text-white/60"
                        : "text-[var(--kifaru-accent)]",
                    ].join(" ")}
                  >
                    {formatLabel(option.stay_type)}
                  </p>
                  <h3 className="mt-3 max-w-[78%] font-serif text-3xl font-semibold leading-tight md:text-4xl">
                    {formatLabel(option.accommodation_type)}
                  </h3>
                  <div className="mt-6 flex items-end gap-2">
                    <span className="font-serif text-5xl font-semibold leading-none">
                      EUR {option.price_per_night}
                    </span>
                    <span
                      className={[
                        "pb-1 text-sm",
                        isFeatured
                          ? "text-white/60"
                          : "text-[var(--kifaru-body)]",
                      ].join(" ")}
                    >
                      / night
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <div className="grid gap-3 border-b border-black/10 pb-5 sm:grid-cols-3">
                    {[
                      { label: "Guests", value: option.number_of_guests },
                      { label: "Min stay", value: `${option.min_nights} nights` },
                      { label: "Weekly", value: `EUR ${option.weekly_price}` },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-md bg-[var(--kifaru-surface)] p-3"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-body)]">
                          {item.label}
                        </p>
                        <p className="mt-1 font-serif text-xl font-semibold text-[var(--kifaru-primary)]">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--kifaru-accent)]">
                      Included
                    </p>
                    <div className="mt-4 grid gap-3">
                      {packageBenefits.map((benefit) => (
                        <div
                          key={benefit}
                          className="flex items-center gap-3 text-sm text-[var(--kifaru-body)]"
                        >
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--kifaru-accent)]/12 text-[var(--kifaru-accent)]">
                            <Check className="h-4 w-4" />
                          </span>
                          {benefit}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto pt-7">
                    <button
                      type="button"
                      onClick={() => onReserve(option)}
                      className={[
                        "inline-flex w-full items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold transition",
                        isFeatured
                          ? "bg-[var(--kifaru-primary)] text-white hover:bg-[color:color-mix(in_srgb,var(--kifaru-primary)_84%,var(--kifaru-accent))]"
                          : "border border-black/10 text-[var(--kifaru-primary)] hover:border-[var(--kifaru-accent)] hover:bg-[var(--kifaru-surface)]",
                      ].join(" ")}
                    >
                      Reserve Package <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-5 grid gap-4 rounded-lg border border-black/10 bg-[var(--kifaru-surface)] p-5 text-sm text-[var(--kifaru-body)] md:grid-cols-3">
          <div>
            <p className="font-semibold text-[var(--kifaru-primary)]">
              Check-in
            </p>
            <p className="mt-1">{property.check_in_time}</p>
          </div>
          <div>
            <p className="font-semibold text-[var(--kifaru-primary)]">
              Check-out
            </p>
            <p className="mt-1">{property.check_out_time}</p>
          </div>
          <div>
            <p className="font-semibold text-[var(--kifaru-primary)]">
              Booking Terms
            </p>
            <p className="mt-1">
              {property.prepayment_percentage}% prepayment, cancel{" "}
              {property.cancellation_days} days before arrival.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function BookingSection({ property }: { property: Property }) {
  const contact = property.contacts[0];

  return (
    <section className="relative overflow-hidden px-4 py-20 md:py-28">
      <Image
        src={imageSrc(property.background_image)}
        alt={property.name}
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/70" />
      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <h2 className="font-serif text-4xl font-semibold text-white md:text-6xl">
          Ready to Book Your Stay?
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-white/72">
          Choose your preferred way to get in touch and start shaping your Kifaru stay.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-md bg-[var(--kifaru-accent)] px-5 py-3 text-sm font-semibold text-white"
          >
            <CalendarCheck className="h-4 w-4" />
            Check Availability
          </Link>
          {contact?.email ? (
            <a
              href={`mailto:${contact.email}?subject=Inquiry about ${encodeURIComponent(property.name)}`}
              className="inline-flex items-center gap-2 rounded-md border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Mail className="h-4 w-4" />
              Email
            </a>
          ) : null}
          {contact?.whatsapp ? (
            <a
              href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}?text=Inquiry about ${encodeURIComponent(property.name)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          ) : null}
          {contact?.phone ? (
            <a
              href={`tel:${contact.phone}`}
              className="inline-flex items-center gap-2 rounded-md border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Phone className="h-4 w-4" />
              Call
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ExploreMore({
  relatedProperties,
}: {
  relatedProperties: Property[];
}) {
  if (relatedProperties.length === 0) return null;

  const featuredProperty = relatedProperties[0];
  const remainingProperties = relatedProperties.slice(1, 5);

  return (
    <section className="bg-[var(--kifaru-surface)] px-4 py-16 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 grid gap-5 md:grid-cols-[1fr_0.55fr] md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--kifaru-accent)]">
              Discover
            </p>
            <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-[var(--kifaru-primary)] md:text-5xl">
              Explore More Properties
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--kifaru-body)]">
              Move through the Kifaru collection by mood, location, and the
              kind of care your next stay needs.
            </p>
          </div>
          <Link
            href="/property"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-black/10 bg-white px-5 py-3 text-sm font-semibold text-[var(--kifaru-primary)] transition hover:border-[var(--kifaru-accent)]"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <Link
            href={`/property/${featuredProperty.slug}`}
            className="group relative min-h-[520px] overflow-hidden rounded-lg bg-black shadow-xl shadow-black/10"
          >
            <Image
              src={imageSrc(featuredProperty.background_image)}
              alt={featuredProperty.name}
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            <div className="absolute left-5 right-5 top-5 flex items-center justify-between gap-3">
              <span className="rounded-full bg-white/12 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">
                Suggested Next
              </span>
              <span className="rounded-full bg-[var(--kifaru-accent)] px-3 py-1 text-xs font-semibold text-white">
                EUR {featuredProperty.price}/night
              </span>
            </div>
            <div className="absolute bottom-6 left-6 right-6">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
                <MapPin className="h-4 w-4 text-[var(--kifaru-accent)]" />
                {featuredProperty.location}, {featuredProperty.country}
              </p>
              <h3 className="font-serif text-4xl font-semibold leading-tight text-white md:text-5xl">
                {featuredProperty.name}
              </h3>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/72">
                {featuredProperty.tagline}
              </p>
              <span className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[var(--kifaru-primary)] transition group-hover:bg-[var(--kifaru-accent)] group-hover:text-white">
                View Details <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {remainingProperties.map((property) => (
            <Link
              key={property.id}
              href={`/property/${property.slug}`}
              className="group grid overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[var(--kifaru-accent)]/60 hover:shadow-lg sm:grid-cols-[150px_1fr]"
            >
              <span className="relative block min-h-[190px] bg-black sm:min-h-0">
                <Image
                  src={imageSrc(property.background_image)}
                  alt={property.name}
                  fill
                  sizes="(min-width: 1024px) 150px, (min-width: 640px) 35vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </span>
              <span className="flex min-h-[190px] flex-col justify-between p-5">
                <span>
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-body)]">
                  <MapPin className="h-3.5 w-3.5 text-[var(--kifaru-accent)]" />
                  {property.location}
                </span>
                <span className="mt-3 block font-serif text-2xl font-semibold leading-tight text-[var(--kifaru-primary)]">
                  {property.name}
                </span>
                </span>
                <span className="mt-4 flex items-center justify-between gap-3 border-t border-black/10 pt-4">
                  <span className="font-serif text-xl font-semibold text-[var(--kifaru-primary)]">
                    EUR {property.price}
                  </span>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--kifaru-accent)]">
                    Explore <ArrowRight className="h-4 w-4" />
                  </span>
                </span>
              </span>
            </Link>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function PropertyDetailsPage({
  property,
  reviews,
  relatedProperties,
}: PropertyDetailsPageProps) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PricingOption | null>(null);
  const availableDates = useMemo(() => buildAvailableDates(), []);
  const accommodationOptions = useMemo(
    () =>
      property.pricing_options.map((option) => ({
        value: option.accommodation_type,
        label: formatLabel(option.accommodation_type),
      })),
    [property.pricing_options],
  );

  const handleReservePackage = (option: PricingOption) => {
    setSelectedPackage(option);
    setBookingOpen(true);
  };

  return (
    <main className="min-h-screen bg-white">
      <HeroSection property={property} />
      <AboutSection property={property} />
      <HighlightsSection property={property} />
      <StayDetails property={property} />
      <AmenitiesSection amenities={property.amenities} />
      <GallerySection gallery={property.property_images} />
      <ReviewsSection reviews={reviews} />
      <PackagesSection property={property} onReserve={handleReservePackage} />
      <BookingSection property={property} />
      <ExploreMore relatedProperties={relatedProperties} />
      {bookingOpen ? (
        <PropertyBookingModal
          open={bookingOpen}
          onClose={() => setBookingOpen(false)}
          onConfirm={() => setBookingOpen(false)}
          property={{
            id: property.id,
            title: property.name,
            image: imageSrc(property.background_image),
            description: property.tagline || property.description,
          }}
          packageId={selectedPackage?.id}
          initialAccommodation={selectedPackage?.accommodation_type}
          initialNights={selectedPackage?.min_nights ?? property.min_nights}
          accommodationOptions={accommodationOptions}
          availableDates={availableDates}
          bookedDates={[]}
        />
      ) : null}
    </main>
  );
}
