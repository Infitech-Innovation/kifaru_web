import Image from "next/image";
import Link from "next/link";
import { Car, ConciergeBell, Leaf, Palette, Wifi } from "lucide-react";

const values = [
  { icon: Palette, label: "Design" },
  { icon: Leaf, label: "Sustainability" },
  { icon: Wifi, label: "Connectivity" },
  { icon: ConciergeBell, label: "Care" },
  { icon: Car, label: "Transportation" },
];

const logoTiles = [
  {
    src: "/images/techandbed-logo.webp",
    alt: "Kifaru Tech and Bed",
    className: "col-start-1 row-start-1",
  },
  {
    src: "/images/ocean-kifaru-logo.webp",
    alt: "Ocean Kifaru",
    className: "col-start-1 row-start-2",
  },
  {
    src: "/images/msabweni.webp",
    alt: "Msambweni Kifaru",
    className: "col-start-1 row-start-3",
  },
  {
    src: "/images/nyali.webp",
    alt: "Nyali Kifaru",
    className: "col-start-3 row-start-1 rounded-br-full",
  },
  {
    src: "/images/rhino.webp",
    alt: "Kifaru rhino",
    className: "col-start-2 row-start-2",
  },
  {
    src: "/images/jet_skiing.webp",
    alt: "Kifaru coast",
    className: "col-start-3 row-start-3 rounded-tr-full",
  },
];

export default function AboutSection() {
  return (
    <section className="bg-white px-4 py-20 md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_0.96fr]">
        <div className="space-y-8">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--kifaru-accent)]">
              The Kifaru Standard
            </p>
            <h2 className="font-serif text-4xl font-semibold leading-tight text-[var(--kifaru-primary)] md:text-5xl">
              A Recognizable Experience, Wherever You Land
            </h2>
          </div>

          <div className="max-w-2xl space-y-5">
            <p className="text-lg leading-8 text-[var(--kifaru-body)]">
              Whether you are working, resting, or reconnecting, Kifaru ensures
              you feel at home anywhere in the world. Each stay is thoughtfully
              curated to include relevant meetings, intimate gatherings,
              networking opportunities, and purpose-driven connections.
            </p>
            <p className="text-lg leading-8 text-[var(--kifaru-body)]">
              Each Kifaru location reflects a shared standard of conscious
              luxury.
            </p>
          </div>

          <div className="grid max-w-2xl grid-cols-2 border-y border-black/10 sm:grid-cols-5">
            {values.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="border-black/10 py-5 text-center transition duration-300 hover:bg-[var(--kifaru-surface)] sm:border-r last:sm:border-r-0"
              >
                <div className="mx-auto grid h-10 w-10 place-items-center text-[var(--kifaru-primary)]">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--kifaru-body)]">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <Link
            href="/about"
            className="inline-flex rounded-md bg-[var(--kifaru-primary)] px-6 py-3 font-semibold text-white transition-colors hover:bg-[color:color-mix(in_srgb,var(--kifaru-primary)_84%,var(--kifaru-accent))]"
          >
            Learn More
          </Link>
        </div>

        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="relative">
            <div className="grid grid-cols-3 grid-rows-3 gap-2">
              {logoTiles.map((item) => (
                <div
                  key={item.alt}
                  className={`group relative aspect-square overflow-hidden bg-white ring-1 ring-black/5 ${item.className}`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="180px"
                    className="object-cover transition duration-500 group-hover:scale-110"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
