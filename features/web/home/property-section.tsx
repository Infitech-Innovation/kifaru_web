"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { homeProperties, type HomeProperty } from "@/data/web-home";

function useInViewOnce<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element || isInView) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [isInView]);

  return { ref, isInView };
}

function PropertyDestination({
  property,
  index,
  isLeft,
  isHighlighted,
  onHover,
}: {
  property: HomeProperty;
  index: number;
  isLeft: boolean;
  isHighlighted: boolean;
  onHover: (index: number | null) => void;
}) {
  const { ref, isInView } = useInViewOnce<HTMLDivElement>();
  const images =
    property.images.length > 0 ? property.images : [property.image];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentImageIndex((current) =>
        current === images.length - 1 ? 0 : current + 1,
      );
    }, 6000);

    return () => window.clearInterval(interval);
  }, [images.length]);

  return (
    <div
      ref={ref}
      className={[
        "relative transition-all duration-700 ease-out",
        isLeft ? "md:pr-14" : "md:pl-14",
        isInView
          ? "translate-x-0 translate-y-0 opacity-100"
          : `${isLeft ? "-translate-x-10" : "translate-x-10"} translate-y-5 opacity-0`,
      ].join(" ")}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
    >
      <Link href={`/property/${property.slug}`} className="group block">
        <article
          className={[
            "mx-auto h-[380px] w-full max-w-[420px] overflow-hidden rounded-lg border border-black/10 bg-white shadow-[0_14px_46px_-14px_rgba(0,0,0,0.16)] transition duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl md:mx-0",
            isLeft ? "md:ml-auto" : "md:mr-auto",
          ].join(" ")}
        >
          <div className="relative h-56 overflow-hidden">
            {images.map((image, imageIndex) => (
              <Image
                key={`${property.slug}-${image}-${imageIndex}`}
                src={image}
                alt={property.name}
                fill
                sizes="(min-width: 768px) 420px, 100vw"
                className={[
                  "object-cover transition duration-700 group-hover:scale-105",
                  currentImageIndex === imageIndex
                    ? "opacity-100"
                    : "opacity-0",
                ].join(" ")}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

            <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-[var(--kifaru-accent)]/90 px-3 py-1 text-sm font-semibold text-white shadow-lg">
              <MapPin className="h-4 w-4" />
              <span>
                {property.location}, {property.country}
              </span>
            </div>
          </div>

          <div className="flex h-[156px] flex-col justify-between p-5">
            <h3
              className={[
                "mb-2 font-serif text-xl font-bold text-[var(--kifaru-primary)]",
                isLeft ? "md:text-right" : "text-left",
              ].join(" ")}
            >
              {property.name}
            </h3>
            <p
              className={[
                "mb-3 line-clamp-2 text-sm leading-6 text-[var(--kifaru-body)]",
                isLeft ? "md:text-right" : "text-left",
              ].join(" ")}
            >
              {property.description}
            </p>

            <div
              className={[
                "flex items-center gap-2 text-sm font-semibold text-[var(--kifaru-accent)] transition-transform duration-300 group-hover:translate-x-1",
                isLeft ? "md:justify-end" : "justify-start",
              ].join(" ")}
            >
              <span>Explore</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </article>
      </Link>

      <div
        className={[
          "absolute top-1/2 hidden -translate-y-1/2 items-center transition-all duration-500 md:flex",
          isLeft ? "right-0 flex-row" : "left-0 flex-row-reverse",
          isInView ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0",
        ].join(" ")}
        style={{ transformOrigin: isLeft ? "right center" : "left center" }}
      >
        <div
          className="h-1 w-12 rounded-full transition-shadow duration-300"
          style={{
            background:
              "linear-gradient(90deg, hsl(30 15% 55%), hsl(25 20% 40%))",
            boxShadow: isHighlighted
              ? "0 0 20px hsl(38 70% 50% / 0.5)"
              : "none",
          }}
        />
        <div
          className={[
            "h-4 w-4 rounded-full border-2 border-[hsl(30_15%_55%)] bg-[hsl(38_70%_50%)] transition duration-300",
            isHighlighted
              ? "scale-125 shadow-[0_0_20px_hsl(38_70%_50%/0.7)]"
              : "scale-100",
          ].join(" ")}
        />
      </div>
    </div>
  );
}

function AnimatedRoad({ hoveredIndex }: { hoveredIndex: number | null }) {
  const { ref, isInView } = useInViewOnce<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-0 hidden w-24 -translate-x-1/2 md:block"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 160 1000"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M80 1000 L80 0"
          stroke="hsl(0 0% 50% / 0.1)"
          strokeWidth="24"
          strokeLinecap="round"
          fill="none"
          className="transition-[stroke-dashoffset] duration-[1800ms] ease-out"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={isInView ? 0 : 1}
        />

        <path
          d="M80 1000 L80 0"
          stroke="hsl(0 0% 0% / 0.25)"
          strokeWidth="18"
          strokeLinecap="round"
          fill="none"
          className="transition-[stroke-dashoffset] delay-100 duration-[1500ms] ease-out"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={isInView ? 0 : 1}
        />

        <path
          d="M80 1000 L80 0"
          stroke="hsl(0 0% 100% / 0.22)"
          strokeWidth="3"
          strokeDasharray="15 10"
          fill="none"
          className={`transition-opacity delay-[1200ms] duration-500 ${isInView ? "opacity-100" : "opacity-0"}`}
        />

        {homeProperties.map((_, i) => {
          const y = 80 + i * 110;
          const isLeft = i % 2 === 0;
          const endX = isLeft ? 20 : 140;
          const ctrlX = isLeft ? 48 : 112;
          const isHovered = hoveredIndex === i;

          return (
            <g key={i}>
              {isHovered ? (
                <path
                  d={`M80 ${y} Q${ctrlX} ${y} ${endX} ${y}`}
                  stroke="hsl(38 70% 50% / 0.35)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                  style={{ filter: "blur(10px)" }}
                />
              ) : null}

              <path
                d={`M80 ${y} Q${ctrlX} ${y} ${endX} ${y}`}
                stroke={
                  isHovered
                    ? "hsl(38 70% 50% / 0.6)"
                    : "hsl(0 0% 0% / 0.25)"
                }
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
                className="transition-[stroke,stroke-dashoffset,opacity] duration-500"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={isInView ? 0 : 1}
                opacity={isInView ? 1 : 0}
              />

              <circle
                cx="80"
                cy={y}
                r={isHovered ? 8 : 6}
                fill={
                  isHovered
                    ? "hsl(38 70% 50% / 0.8)"
                    : "hsl(0 0% 50% / 0.16)"
                }
                className="transition-all duration-300"
              />
            </g>
          );
        })}

        <circle
          cx="80"
          cy="950"
          r={isInView ? 12 : 0}
          fill="hsl(38 70% 50% / 0.7)"
          className="transition-all delay-300 duration-500"
        />
        <circle
          cx="80"
          cy="950"
          r="28"
          fill="none"
          stroke="hsl(38 70% 50% / 0.35)"
          strokeWidth="2"
          className={isInView ? "animate-ping" : "opacity-0"}
        />
      </svg>
    </div>
  );
}

export default function PropertySection() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[var(--kifaru-surface)] via-white/60 to-[var(--kifaru-surface)] px-4 py-20">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-10 top-20 h-64 w-64 rounded-full bg-[var(--kifaru-accent)]/5 blur-3xl" />
        <div className="absolute bottom-40 right-10 h-96 w-96 rounded-full bg-[var(--kifaru-nature)]/5 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto mb-16 max-w-3xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--kifaru-accent)]">
          <Compass className="h-5 w-5 animate-spin [animation-duration:20s]" />
          Begin Your Journey
        </div>
        <h2 className="font-serif text-4xl font-bold text-[var(--kifaru-primary)] md:text-5xl">
          Discover Our Destinations
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--kifaru-body)]">
          Follow the path to extraordinary experiences. Each destination offers
          a unique blend of luxury, culture, and unforgettable moments.
        </p>
      </div>

      <div className="relative mx-auto min-h-[760px] max-w-6xl md:min-h-[980px]">
        <AnimatedRoad hoveredIndex={hoveredIndex} />

        <div className="relative z-10 grid gap-x-6 gap-y-8 md:grid-cols-2 md:gap-y-0">
          {homeProperties.map((property, index) => {
            const isLeft = index % 2 === 0;

            return (
              <div
                key={property.id}
                className={isLeft ? "md:col-start-1" : "md:col-start-2"}
                style={{ gridRow: index + 1 }}
              >
                <PropertyDestination
                  property={property}
                  index={index}
                  isLeft={isLeft}
                  isHighlighted={hoveredIndex === index}
                  onHover={setHoveredIndex}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
