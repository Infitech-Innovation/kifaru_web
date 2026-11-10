"use client";

import Image from "next/image";
import { motion } from "framer-motion";

function Linkedin({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="2" />
      <path d="M7 10v7M7 7h.01M11 17v-7M11 13a3 3 0 0 1 6 0v4" />
    </svg>
  );
}

function Twitter({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 5.9a8.3 8.3 0 0 1-2.4.7 4.2 4.2 0 0 0 1.8-2.3 8.3 8.3 0 0 1-2.7 1 4.2 4.2 0 0 0-7.2 3.8 11.9 11.9 0 0 1-8.6-4.4 4.2 4.2 0 0 0 1.3 5.6 4.2 4.2 0 0 1-1.9-.5v.1a4.2 4.2 0 0 0 3.4 4.1 4.2 4.2 0 0 1-1.9.1 4.2 4.2 0 0 0 3.9 2.9A8.4 8.4 0 0 1 2 18.7a11.8 11.8 0 0 0 18.2-10 8.5 8.5 0 0 0 1.8-2.8Z" />
    </svg>
  );
}

function Instagram({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

function Facebook({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z" />
    </svg>
  );
}
const george = "/images/Victor.webp";
const oliver = "/images/georges.webp";
const debbie = "/images/aboutbg.webp";
const alexander = "/images/contactbg-2.webp";

const teamMembers = [
  {
    image:oliver,
    name: "Olivier Vanden Eynde",
    title: "Partner",
    quote:
      "Olivier Vanden Eynde is a pioneer in development cooperation, combining social impact with entrepreneurship across Europe and Kenya.",
    socials: {
      linkedin: "#",
      twitter: "#",
      instagram: "#",
      facebook: "#",
    },
  },
  {
    image:debbie,
    name: "Debbie",
    title: "Partner",
    quote:
      "After a decade of rich experiences in finance and entrepreneurship, Debbie embraced her passion for building ventures and co-founded 'Close the Gap Kenya' with Olivier",
    socials: {
      linkedin: "#",
      twitter: "#",
      facebook: "#",
    },
  },
  {
    image: alexander,
    name: "Alexander",
    title: "Junior",
    quote:
      "Alexander is a true 'born global', having grown up in Amsterdam, Brussels, and Mombasa, thriving in diverse cultures and languages.",
    socials: {
      linkedin: "#",
      instagram: "#",
      facebook: "#",
    },
  },
  {
    image: george,
    name: "Victor Georges Vanden",
    title: "Junior",
    quote:
      "Victor is a true 'born global', having grown up in Amsterdam, Brussels, and Mombasa, thriving in diverse cultures and languages.",
    socials: {
      linkedin: "#",
      twitter: "#",
      instagram: "#",
      facebook: "#",
    },
  },
];

interface PersonCardProps {
  image: string;
  name: string;
  title: string;
  quote: string;
  socials: {
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    facebook?: string;
  };
  delay?: number;
}

const PersonCard = ({
  image,
  name,
  title,
  quote,
  socials,
  delay = 0,
}: PersonCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className="group relative h-full"
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-card border border-border transition-all duration-500 hover:border-primary/30 hover:shadow-[0_0_30px_color-mix(in_oklch,var(--kifaru-accent)_20%,transparent)]">
        <div className="relative h-80 shrink-0 overflow-hidden">
          <Image
            src={image}
            alt={name}
            fill
            sizes="(min-width: 1280px) 286px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent opacity-80" />

          <motion.div className="absolute inset-0 flex items-center justify-center p-6 bg-card/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-500">
            <p className="text-center text-foreground/90 italic text-md leading-relaxed font-light">
              &ldquo;{quote}&rdquo;
            </p>
          </motion.div>
        </div>

        {/* Content */}
        <div className="relative flex flex-1 flex-col p-6">
          <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />

          <div className="flex flex-1 flex-col gap-3">
            <div>
              <h3 className="text-xl font-semibold text-foreground font-serif tracking-wide">
                {name}
              </h3>
              <p className="text-sm text-primary font-medium uppercase tracking-widest mt-1">
                {title}
              </p>
            </div>

            <div className="mt-auto flex gap-3 pt-2">
              {socials.linkedin && (
                <a
                  href={socials.linkedin}
                  aria-label={`${name} on LinkedIn`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-secondary/50 text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:scale-110"
                >
                  <Linkedin size={16} />
                </a>
              )}
              {socials.facebook && (
                <a
                  href={socials.facebook}
                  aria-label={`${name} on Facebook`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-secondary/50 text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:scale-110"
                >
                  <Facebook size={16} />
                </a>
              )}
              {socials.twitter && (
                <a
                  href={socials.twitter}
                  aria-label={`${name} on Twitter`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-secondary/50 text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:scale-110"
                >
                  <Twitter size={16} />
                </a>
              )}
              {socials.instagram && (
                <a
                  href={socials.instagram}
                  aria-label={`${name} on Instagram`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-secondary/50 text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:scale-110"
                >
                  <Instagram size={16} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default function TeamSection() {
  return (
    <section className="py-24 px-6 min-h-screen flex flex-col justify-center">
      <div className="max-w-7xl mx-auto w-full">
        <div className="mb-16 flex flex-col items-center gap-4 text-center">
          <h2 className="text-4xl! md:text-5xl! lg:text-6xl! font-bold! bg-gradient-to-r from-primary to-[var(--kifaru-nature)] bg-clip-text text-transparent">
            Meet Our Visionaries
          </h2>
          <p className="w-full max-w-2xl text-center text-lg text-muted-foreground">
            Passionate minds crafting digital experiences
          </p>
        </div>

        <div className="grid auto-rows-fr grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {teamMembers.map((member, index) => (
            <PersonCard key={member.name} {...member} delay={index * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}
