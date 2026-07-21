import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <section className="bg-[var(--kifaru-surface)] px-4 py-16">
      <div className="relative mx-auto min-h-[440px] max-w-6xl overflow-hidden rounded-lg bg-black">
        <Image
          src="/images/contactbg-3.webp"
          alt="Kifaru coastal property"
          fill
          sizes="(min-width: 1024px) 1152px, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/15" />

        <div className="relative z-10 flex min-h-[440px] items-center px-6 py-12 md:px-10 lg:px-14">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.26em] text-[var(--kifaru-accent)]">
              Plan Your Kifaru Stay
            </p>
            <h2 className="font-serif text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">
              Join hundreds of satisfied guests across our properties.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/80">
              Choose a stay shaped by comfort, local knowledge, and attentive
              support from the first conversation.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/property"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--kifaru-accent)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[color:color-mix(in_srgb,var(--kifaru-accent)_86%,black)]"
              >
                Explore Properties <ArrowRight size={18} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-md border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white hover:text-[var(--kifaru-primary)]"
              >
                Contact Concierge
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
