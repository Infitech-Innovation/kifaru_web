"use client";

import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import { MapPin, CalendarDays, ArrowRight, Check, Mail, Phone, ArrowLeft, Users, Moon, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACCOMMODATION_TYPES, type AccommodationType } from "@/types/category.types";
import { useValidatePromoCode } from "@/hooks/usePromo";
import "./bookingpreview.css";

type BookingReviewProps = {
  booking: {
    property_name: string;
    destination: string;
    accommodation_type: AccommodationType;
    check_in: string;
    check_out: string;
    nights: number;
    number_of_adults: number;
    number_of_children: number;
    guest: { fullName: string; email: string; phone: string; idNumber: string };
    pricing?: { total_amount: number | string; total_nights: number; currency?: string };
  };
  onBack: () => void;
  onConfirm: (promoCode?: string) => void;
  isPending: boolean;
  isCalculating: boolean;
  canConfirm: boolean;
  errorMessage?: string;
  onRetryPrice?: () => void;
  accommodationLabel?: string;
};

function parseAmount(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return NaN;
}

export default function BookingReview({ booking, onBack, onConfirm, isPending, isCalculating, canConfirm, errorMessage, onRetryPrice, accommodationLabel }: BookingReviewProps) {
  const [promoCode, setPromoCode] = useState("");
  const promo = useValidatePromoCode();
  const { mutate: validatePromo } = promo;
  const code = promoCode.trim();
  const parsedBookingAmount = parseAmount(booking.pricing?.total_amount);
  const bookingAmount = Number.isFinite(parsedBookingAmount) && parsedBookingAmount >= 0 ? parsedBookingAmount : null;
  const responseIsCurrent = bookingAmount !== null && promo.variables?.code === code && promo.variables.booking_amount === bookingAmount;
  const checkingPromo = !!code && bookingAmount !== null && canConfirm && !isCalculating && (!responseIsCurrent || promo.isPending);
  useEffect(() => {
    if (!code || bookingAmount === null || !canConfirm || isPending || isCalculating || responseIsCurrent) return;
    const timer = setTimeout(() => validatePromo({ code, booking_amount: bookingAmount }), 500);
    return () => clearTimeout(timer);
  }, [code, bookingAmount, canConfirm, isPending, isCalculating, responseIsCurrent, validatePromo]);
  const result = responseIsCurrent && !promo.isPending && !isCalculating ? promo.data : undefined;
  const discountAmount = parseAmount(result?.valid ? result.discount_amount : undefined);
  const finalAmount = parseAmount(result?.valid ? result.final_amount : undefined);
  const appliedPromo = result?.valid && Number.isFinite(discountAmount) && Number.isFinite(finalAmount)
    && discountAmount >= 0 && finalAmount >= 0 && bookingAmount !== null
    && Math.abs(bookingAmount - discountAmount - finalAmount) < 0.01
    ? { ...result, discount_amount: discountAmount, final_amount: finalAmount } : undefined;
  const promoError = responseIsCurrent && promo.isError ? promo.error.response?.data?.error || promo.error.response?.data?.detail || promo.error.response?.data?.message || "We couldn't validate this promo code. Please try again."
    : result && !result.valid ? result.error || "This promo code is not valid."
    : result?.valid && !appliedPromo ? "We couldn't calculate the promo discount. Please try again."
    : undefined;
  const canRetryPromo = responseIsCurrent && !checkingPromo && (promo.isError || (!!result?.valid && !appliedPromo));
  const confirmDisabled = isPending || isCalculating || bookingAmount === null || !canConfirm || (!!code && !appliedPromo);
  const money = (amount: number | string) => new Intl.NumberFormat("en-IE", { style: "currency", currency: booking.pricing?.currency || "EUR", minimumFractionDigits: 2 }).format(Number(amount));
  const nights = booking.pricing?.total_nights ?? booking.nights;
  const guests = booking.number_of_adults + booking.number_of_children;
  const accommodation = accommodationLabel ?? ACCOMMODATION_TYPES.find(type => type.value === booking.accommodation_type)?.label ?? booking.accommodation_type.replaceAll("_", " ");
  const total = isCalculating ? "Calculating..." : appliedPromo ? money(appliedPromo.final_amount) : bookingAmount !== null ? money(bookingAmount) : "Unavailable";
  const initials = booking.guest.fullName.trim().split(/\s+/).slice(0, 2).map(name => name[0]).join("");

  return (
    <section className="booking-preview" aria-label="Review your booking">
      <nav className="preview-topbar" aria-label="Booking navigation">
        <button type="button" className="preview-back" onClick={() => onBack()} disabled={isPending}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to your booking
        </button>
        <ol className="preview-progress" aria-label="Booking progress">
          <li><span><Check size={12} aria-hidden="true" /></span> Your details</li>
          <li aria-current="step"><span>2</span> Review</li>
        </ol>
      </nav>

      <div className="preview-layout">
        <div className="preview-details">
          <section className="preview-card preview-stay" aria-labelledby="preview-stay-title">
            <div className="preview-section-heading">
              <h2 id="preview-stay-title">Your stay</h2>
              <span className="preview-tag"><Moon size={13} aria-hidden="true" />{nights} {nights === 1 ? "night" : "nights"}</span>
            </div>
            <div className="preview-property">
              <span className="preview-property-icon"><MapPin size={23} aria-hidden="true" /></span>
              <div>
                <h3>{booking.property_name || booking.destination}</h3>
                <p>{accommodation}</p>
              </div>
            </div>
            <div className="preview-dates">
              <DateBox label="Check in" date={booking.check_in} />
              <span className="preview-date-arrow"><ArrowRight size={18} aria-hidden="true" /></span>
              <DateBox label="Check out" date={booking.check_out} />
            </div>
            <div className="preview-occupancy">
              <Users size={18} aria-hidden="true" />
              <div><strong>{guests} {guests === 1 ? "guest" : "guests"}</strong><p>{booking.number_of_adults} {booking.number_of_adults === 1 ? "adult" : "adults"}{booking.number_of_children > 0 && `, ${booking.number_of_children} ${booking.number_of_children === 1 ? "child" : "children"}`}</p></div>
            </div>
          </section>

          <section className="preview-card preview-guest" aria-labelledby="preview-guest-title">
            <div className="preview-section-heading"><h2 id="preview-guest-title">Guest details</h2><span className="preview-caption">Primary guest</span></div>
            <div className="preview-guest-name"><span className="preview-initials" aria-hidden="true">{initials}</span><h3>{booking.guest.fullName}</h3></div>
            <dl className="preview-contact-grid">
              <div><dt><Mail size={14} aria-hidden="true" /> Email address</dt><dd>{booking.guest.email}</dd></div>
              <div><dt><Phone size={14} aria-hidden="true" /> Phone number</dt><dd>{booking.guest.phone}</dd></div>
              {booking.guest.idNumber && <div><dt>ID / Passport number</dt><dd>{booking.guest.idNumber}</dd></div>}
            </dl>
          </section>
          <p className="preview-edit-note">Something needs changing? <button type="button" onClick={() => onBack()} disabled={isPending}>Go back to your booking <ArrowRight size={13} aria-hidden="true" /></button></p>
        </div>

        <aside className="preview-summary" aria-labelledby="preview-summary-title">
          <div className="preview-summary-heading"><p className="preview-eyebrow">Made for your next escape</p><h2 id="preview-summary-title">Your booking summary</h2></div>
          <dl className="preview-price-details">
            <div><dt>Accommodation</dt><dd>{accommodation}</dd></div>
            <div><dt>Duration</dt><dd>{nights} {nights === 1 ? "night" : "nights"}</dd></div>
            <div><dt>Guests</dt><dd>{guests} {guests === 1 ? "guest" : "guests"}</dd></div>
          </dl>
          {appliedPromo && bookingAmount !== null && <dl className="preview-promo-breakdown"><div><dt>Original total</dt><dd>{money(bookingAmount)}</dd></div><div><dt>Discount amount</dt><dd>-{money(appliedPromo.discount_amount)}</dd></div></dl>}
          <div className="preview-total"><span>{appliedPromo ? "Final discounted total" : "Total stay amount"}</span><strong>{total}</strong><p>For your entire stay</p></div>
          <div className="preview-promo">
            <label htmlFor="booking-promo-code">Promo code <span className="preview-optional">Optional</span></label>
            <div className="preview-promo-controls">
              <input id="booking-promo-code" name="promo_code" type="text" placeholder="Enter promo code" value={promoCode} disabled={isPending} autoComplete="off" aria-invalid={!!promoError} aria-describedby={promoError || appliedPromo || checkingPromo ? "booking-promo-feedback" : undefined} onChange={(event) => { setPromoCode(event.target.value); promo.reset(); }} />
            </div>
            {checkingPromo && <p id="booking-promo-feedback" className="preview-promo-checking" role="status"><Loader2 size={14} className="animate-spin" aria-hidden="true" />Checking promo code...</p>}
            {promoError && <p id="booking-promo-feedback" className="preview-promo-error" role="alert">{promoError}</p>}
            {appliedPromo && <div id="booking-promo-feedback" className="preview-promo-success" role="status"><p>{appliedPromo.message}</p><button type="button" disabled={isPending} onClick={() => { setPromoCode(""); promo.reset(); }}>Remove code</button></div>}
            {canRetryPromo && <button type="button" className="preview-retry" disabled={isPending} onClick={() => promo.reset()}>Retry promo code</button>}
          </div>
          {!!errorMessage && <div className="preview-error" role="alert"><AlertCircle size={18} aria-hidden="true" /><div><strong>We couldn&apos;t confirm your booking</strong><p>{errorMessage || "Please try again. If the problem continues, review your booking details."}</p></div></div>}
          {onRetryPrice && <button type="button" className="preview-retry" onClick={onRetryPrice}>Retry price</button>}
          <Button className="preview-confirm" onClick={() => { if (!confirmDisabled) onConfirm(appliedPromo?.code); }} disabled={confirmDisabled}>
            {isPending ? <><Loader2 size={17} className="animate-spin" aria-hidden="true" /> Confirming booking...</> : <>Confirm booking <ArrowRight size={17} aria-hidden="true" /></>}
          </Button>
          <p className="preview-terms">By confirming, you agree to the property house rules and cancellation policy.</p>
        </aside>
      </div>
    </section>
  );
}

function DateBox({ label, date }: { label: string; date: string }) {
  const parsedDate = parseISO(date);
  return (
    <div className="preview-date">
      <p><CalendarDays size={14} aria-hidden="true" />{label}</p>
      <time dateTime={date}>{format(parsedDate, "dd MMM yyyy")}</time>
      <span>{format(parsedDate, "EEEE")}</span>
    </div>
  );
}
