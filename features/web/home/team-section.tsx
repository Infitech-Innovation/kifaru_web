import Image from "next/image";
import { teamMembers } from "@/data/web-home";

const socialIcons = [
  { name: "Facebook", icon: "/icons/cl-facebook.png", href: "#" },
  { name: "Instagram", icon: "/icons/cl-instagram.png", href: "#" },
  { name: "WhatsApp", icon: "/icons/cl-whatsapp.png", href: "#" },
];

export default function TeamSection() {
  return (
    <section className="bg-white px-4 py-20 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--kifaru-accent)]">
            Our Team
          </p>
          <h2 className="font-serif text-4xl font-semibold leading-tight text-[var(--kifaru-primary)] md:text-5xl">
            Meet Our Visionaries
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--kifaru-body)]">
            Passionate minds crafting purposeful hospitality experiences across
            Kenya and beyond.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {teamMembers.map((member, index) => (
            <article
              key={member.name}
              className="group flex h-full flex-col overflow-hidden rounded-lg border border-black/10 bg-[var(--kifaru-surface)] transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-black">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[var(--kifaru-primary)]">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--kifaru-accent)]">
                    {member.title}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold leading-tight text-white">
                    {member.name}
                  </h3>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="line-clamp-4 text-sm leading-6 text-[var(--kifaru-body)]">
                  {member.quote}
                </p>
                <div className="mt-auto flex gap-2 pt-5">
                  {socialIcons.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      aria-label={`${member.name} on ${social.name}`}
                      className="grid h-9 w-9 place-items-center rounded-md border border-black/10 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[var(--kifaru-accent)] hover:shadow-sm"
                    >
                      <Image
                        src={social.icon}
                        alt={social.name}
                        width={20}
                        height={20}
                        className="h-5 w-5 object-contain"
                      />
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
