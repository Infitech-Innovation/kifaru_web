import Image from "next/image";
import { whyChooseItems } from "@/data/web-about";

export default function WhyUsSection() {
  return (
    <section className="bg-white px-4 py-20 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-14 flex max-w-3xl flex-col items-center gap-5 text-center">
          <h2 className="font-serif text-4xl font-semibold leading-tight text-[var(--kifaru-primary)] md:text-5xl">
            Why Choose Kifaru?
          </h2>
          <p className="w-full max-w-2xl text-lg text-center leading-8 text-[var(--kifaru-body)]">
            Discover what sets us apart and makes every stay an unforgettable experience.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {whyChooseItems.map((item, index) => (
            <article
              key={item.title}
              className="group relative overflow-hidden rounded-lg border border-black/10 bg-[var(--kifaru-surface)] p-6 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
            >
              <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-[var(--kifaru-accent)]/10 transition duration-300 group-hover:bg-[var(--kifaru-accent)]/20" />

              <div className="relative z-10">
                <div className="mb-7 flex items-start justify-between gap-4">
                  <div className="grid h-14 w-14 place-items-center rounded-md border border-black/10 bg-white shadow-sm">
                    <Image
                      src={item.icon}
                      alt=""
                      width={42}
                      height={42}
                      className="h-10 w-10 object-contain"
                    />
                  </div>
                  <span className="font-serif text-3xl text-[var(--kifaru-accent)]/70">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="text-xl font-semibold leading-7 text-[var(--kifaru-primary)]">
                  {item.title}
                </h3>
                <p className="mt-3 text-base leading-7 text-[var(--kifaru-body)]">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
