"use client";

import { ArrowRight, Check } from "lucide-react";
import type { Property, PricingOption } from "@/types/property.types";
import { formatLabel } from "./utils";

export default function PackagesSection({
  property,
  onReserve,
}: {
  property: Property;
  onReserve: (option: PricingOption) => void;
}) {
  if (property.pricing_options.length === 0) return null;

  const packageCount = property.pricing_options.length;
  const compactFonts = packageCount === 6;
  const cardWidth = packageCount === 3 || packageCount >= 5
    ? "w-full md:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
    : "w-full md:w-[calc((100%-1.25rem)/2)]";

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

        <div className="flex flex-wrap justify-center gap-5">
          {property.pricing_options.map((option) => {
            const isWeekly = option.stay_type === "weekly";
            const price = isWeekly ? option.weekly_price : option.price_per_night;
            const hasPrice = price != null && price.trim() !== "" && Number.isFinite(Number(price)) && Number(price) > 0;
            const packageDetails = [
              { label: "Guests", value: option.number_of_guests },
              { label: "Min stay", value: `${option.min_nights} nights` },
            ];
            const packageBenefits = [
              ...(option.includes_breakfast === true ? ["Breakfast included"] : []),
              ...(option.includes_fullboard === true ? ["Full board included"] : []),
            ];

            return (
              <article
                key={option.id}
                className={`relative flex min-h-[430px] flex-col overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${cardWidth}`}
              >
                <div
                  className="bg-[var(--kifaru-surface)] p-6 text-[var(--kifaru-primary)] md:p-7"
                >
                  <p
                    className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--kifaru-accent)]"
                  >
                    {option.stay_type === "long_term"
                      ? "Long stays"
                      : option.stay_type === "short_term"
                        ? "Short stays"
                        : formatLabel(option.stay_type)}
                  </p>
                  <h3 className={`mt-3 font-serif font-semibold leading-tight ${compactFonts ? "text-2xl md:text-3xl lg:text-2xl" : "text-3xl md:text-4xl"}`}>
                    {formatLabel(option.accommodation_type)}
                  </h3>
                  <div className="mt-6 flex items-end gap-2">
                    <span className={`font-serif font-semibold leading-none ${compactFonts ? "text-3xl sm:text-4xl" : "text-5xl"}`}>
                      {hasPrice ? `EUR ${price}` : "Price on request"}
                    </span>
                    {hasPrice && (
                    <span
                      className="pb-1 text-sm text-[var(--kifaru-body)]"
                    >
                      / {isWeekly ? "week" : "night"}
                    </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <div className="grid gap-3 border-b border-black/10 pb-5 sm:grid-cols-2">
                    {packageDetails.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-md bg-[var(--kifaru-surface)] p-3"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-body)]">
                          {item.label}
                        </p>
                        <p className={`mt-1 font-serif font-semibold text-[var(--kifaru-primary)] ${compactFonts ? "text-lg" : "text-xl"}`}>
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {packageBenefits.length > 0 && (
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
                  )}

                  <div className="mt-auto pt-7">
                    <button
                      type="button"
                      onClick={() => onReserve(option)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-black/10 px-5 py-3 text-sm font-semibold text-[var(--kifaru-primary)] transition hover:border-[var(--kifaru-accent)] hover:bg-[var(--kifaru-surface)]"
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

