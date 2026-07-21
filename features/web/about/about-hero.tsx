import Image from "next/image";

const heroStats = [
  { value: "24/7", label: "Guest care" },
  { value: "3+", label: "Retreat settings" },
  { value: "1", label: "Shared standard" },
];

export default function AboutHero() {
  return (
    <section className="relative min-h-[72vh] overflow-hidden bg-black">
      <Image
        src="/images/aboutbg.webp"
        alt="Kifaru retreat landscape"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/10" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--kifaru-surface)]" />

      <div className="relative z-10 mx-auto flex min-h-[72vh] max-w-6xl items-end px-4 pb-12 pt-24 md:pb-16">
        <div className="grid w-full gap-8 lg:grid-cols-[1fr_420px] lg:items-end">
          <div className="max-w-3xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[var(--kifaru-accent)]">
              About Kifaru
            </p>
            <h1 className="font-serif text-5xl font-bold leading-tight tracking-wide text-white drop-shadow-lg md:text-7xl">
              African soul,
              <br />
              European calm.
            </h1>
            <p className="mt-6 max-w-2xl text-lg font-light leading-8 text-white/90 drop-shadow md:text-2xl">
              Blending luxury, nature, and African culture into unforgettable
              experiences shaped around care, purpose, and place.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-white/15 bg-white/10 p-3 backdrop-blur-md max-sm:grid-cols-1">
            {heroStats.map((stat) => (
              <div key={stat.label} className="rounded-md bg-white/10 p-4">
                <p className="font-serif text-3xl font-semibold text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-white/70">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
