import Image from "next/image";
import { CheckCircle } from "lucide-react";

const experiencePoints = [
  {
    title: "Easy and transparent booking",
    description: "Simple, clear pricing with no hidden fees or surprises.",
  },
  {
    title: "One dedicated account manager",
    description:
      "A single point of contact who knows your preferences and needs.",
  },
  {
    title: "End-to-end support",
    description:
      "From inquiry and booking to on-site execution, we handle everything.",
  },
  {
    title: "24/7 follow-up and care",
    description: "On-the-ground support ensuring peace of mind at every stage.",
  },
];

export default function StorySection() {
  return (
    <section className="bg-[var(--kifaru-surface)] px-4 py-20">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="space-y-6">
          <span className="block text-sm uppercase tracking-[0.2em] text-[var(--kifaru-accent)]">
            Our Story
          </span>
          <h2 className="font-serif text-4xl font-bold leading-tight text-[var(--kifaru-primary)] md:text-5xl">
            Small in Scale, Big in Impact
          </h2>
          <p className="text-lg leading-8 text-[var(--kifaru-body)]">
            Debbie and Olivier are the inspirers behind Kifaru Tech & Bed.
            Guided by compassion, curiosity, and connection, their journey spans
            continents with a mission to create opportunity where it is least
            accessible.
          </p>
          <p className="text-lg leading-8 text-[var(--kifaru-body)]">
            Kifaru, meaning rhino in Swahili, is a place of inspiration where
            work, rest, and discovery meet. African soul, European calm.
          </p>
        </div>

        <div className="relative lg:order-first">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-white">
            <Image
              src="/images/kifaru-about.webp"
              alt="Kifaru hospitality experience"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
          </div>

          <div className="absolute -bottom-6 right-4 max-w-[210px] rounded-lg border border-black/10 bg-white p-5 shadow-xl">
            <p className="font-serif text-3xl text-[var(--kifaru-accent)]">
              24/7
            </p>
            <p className="mt-1 text-sm leading-5 text-[var(--kifaru-body)]">
              Care & support on the ground
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-20 grid max-w-6xl gap-10 lg:grid-cols-2">
        <div>
          <span className="mb-4 block text-sm uppercase tracking-[0.2em] text-[var(--kifaru-accent)]">
            We Make Every Interaction
          </span>
          <h2 className="font-serif text-4xl font-bold text-[var(--kifaru-primary)]">
            Effortless & Human-Centered
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-[var(--kifaru-body)]">
            Our goal is to make every interaction effortless and
            human-centered. From the moment you reach out, we are here to serve.
          </p>
        </div>

        <ul className="space-y-6">
          {experiencePoints.map((point) => (
            <li key={point.title} className="flex gap-4">
              <CheckCircle className="mt-1 h-5 w-5 shrink-0 text-[var(--kifaru-accent)]" />
              <div>
                <h4 className="text-lg font-semibold text-[var(--kifaru-primary)]">
                  {point.title}
                </h4>
                <p className="mt-1 text-base leading-7 text-[var(--kifaru-body)]">
                  {point.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
