"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarCheck, Mail, MessageCircle, Phone } from "lucide-react";
import type { Property } from "@/types/property.types";
import { FALLBACK_IMAGE_SRC, resolveImageSrc as imageSrc } from "@/hooks/resolveImage";

export default function BookingSection({ property }: { property: Property }) {
  const contact = property.contacts?.[0];
  if (!contact) return null;

  return (
    <section className="relative overflow-hidden px-4 py-20 md:py-28">
      <Image
                unoptimized
        src={imageSrc(property.background_image) ?? FALLBACK_IMAGE_SRC}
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

