import { PAYMENT_META, STATUS_META } from "@/data/bookings";
import type { AccommodationDisplayType, Booking } from "@/data/bookings";
import type { BookingStatus } from "@/types/booking.types";
import type { PaymentStatus } from "@/types/payment.types";

function formatEUR(amount: string | number) {
  return "\u20ac" + Number(amount).toLocaleString("en-IE");
}

function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

function daysUntil(iso: string) {
  const target = new Date(iso + "T00:00:00");
  return Math.round((target.getTime() - Date.now()) / 86400000);
}

function isFutureBooking(booking: Booking) {
  return new Date(booking.check_in + "T00:00:00").getTime() > Date.now();
}

function canCancelBooking(booking: Booking) {
  return booking.payment_status === "completed" && isFutureBooking(booking) && booking.status !== "cancelled" && booking.status !== "completed";
}

function needsPayment(booking: Booking) {
  return (
    (booking.payment_status === "pending" ||
      booking.payment_status === "failed") &&
    booking.status !== "cancelled"
  );
}

function relativeLabel(booking: Booking) {
  const d = daysUntil(booking.check_in);
  if (booking.status === "completed") return "Stayed";
  if (booking.status === "cancelled") return "Cancelled";
  if (d < 0) return "In progress";
  if (d === 0) return "Checking in today";
  if (d === 1) return "Tomorrow";
  return `In ${d} days`;
}

function statusDotClass(status: BookingStatus) {
  const classes: Record<BookingStatus, string> = {
    pending: "bg-[var(--kifaru-accent)]",
    confirmed: "bg-[var(--kifaru-nature)]",
    completed: "bg-slate-500",
    cancelled: "bg-[var(--kifaru-danger)]",
  };

  return classes[status];
}

function paymentBadgeClass(status: PaymentStatus) {
  const classes: Record<PaymentStatus, string> = {
    completed: "border-[color:color-mix(in_srgb,var(--kifaru-nature)_28%,transparent)] text-[var(--kifaru-nature)]",
    pending: "border-[color:color-mix(in_srgb,var(--kifaru-accent)_35%,transparent)] text-[var(--kifaru-accent)]",
    failed: "border-[color:color-mix(in_srgb,var(--kifaru-danger)_35%,transparent)] text-[var(--kifaru-danger)]",
  };

  return classes[status];
}

type PropertyMarkProps = {
  type: AccommodationDisplayType;
};

function PropertyMark({ type }: PropertyMarkProps) {
  const common = { width: 46, height: 46, viewBox: "0 0 46 46", fill: "none" };
  const stroke = "var(--kifaru-accent)";

  switch (type) {
    case "villa":
      return (
        <svg {...common}>
          <path d="M8 26 L23 13 L38 26" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="12" y="26" width="22" height="12" rx="1" stroke={stroke} strokeWidth="2" />
          <path d="M20 38 V30 H26 V38" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case "cottage":
      return (
        <svg {...common}>
          <path d="M10 24 L23 15 L36 24" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="14" y="24" width="18" height="12" rx="1" stroke={stroke} strokeWidth="2" />
          <circle cx="26" cy="30" r="1.6" fill={stroke} />
        </svg>
      );
    case "lodge":
      return (
        <svg {...common}>
          <path d="M8 30 L16 16 L24 30 Z" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 30 L28 18 L38 30 Z" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case "apartment":
      return (
        <svg {...common}>
          <rect x="13" y="10" width="20" height="26" rx="1" stroke={stroke} strokeWidth="2" />
          <path d="M18 16h2M26 16h2M18 22h2M26 22h2M18 28h2M26 28h2" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="10" y="14" width="26" height="20" rx="1" stroke={stroke} strokeWidth="2" />
          <path d="M10 20 h26" stroke={stroke} strokeWidth="2" />
          <circle cx="17" cy="17" r="1.4" fill={stroke} />
        </svg>
      );
  }
}

type BookingCardProps = {
  booking: Booking;
  onOpen?: (id: number) => void;
  context?: "guest" | "admin";
};

const buttonBase = "rounded-lg px-3.5 py-2 text-[12.5px] font-semibold whitespace-nowrap transition-colors max-sm:flex-1 max-sm:text-center";

export function BookingCard({ booking, onOpen, context = "guest" }: BookingCardProps) {
  const status = STATUS_META[booking.status];
  const payment = booking.payment_status
    ? PAYMENT_META[booking.payment_status]
    : null;
  const showPayment = needsPayment(booking);
  const showCancel = canCancelBooking(booking);

  return (
    <article className="flex items-center gap-5 rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm transition-colors hover:border-[color:color-mix(in_srgb,var(--kifaru-accent)_35%,transparent)] max-sm:flex-col max-sm:items-stretch">
      <div className="h-[46px] w-[46px] shrink-0 max-sm:hidden">
        <PropertyMark type={booking.accommodation_type} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="m-0 font-serif text-lg font-medium text-[var(--kifaru-primary)]">{booking.property_name}</h3>
            <p className="mt-1 text-[12.5px] text-[var(--kifaru-body)]">{booking.property_location}</p>
          </div>
          <span className="pt-1 font-mono text-[11.5px] whitespace-nowrap text-[var(--kifaru-nature)]">{relativeLabel(booking)}</span>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[13px] text-[var(--kifaru-primary)]">
            <span>{formatDate(booking.check_in)}</span>
            <span className="text-[var(--kifaru-body)]">→</span>
            <span>{formatDate(booking.check_out)}</span>
            <span className="text-xs text-[var(--kifaru-body)]">· {booking.total_days} nights</span>
          </div>
          <div className="text-[12.5px] text-[var(--kifaru-body)]">
            {booking.number_of_adults !== undefined
              ? `${booking.number_of_adults} adult${booking.number_of_adults === 1 ? "" : "s"}`
              : booking.number_of_guests !== undefined
                ? `${booking.number_of_guests} guests`
                : "Guest count unavailable"}
            {booking.number_of_children !== undefined &&
            booking.number_of_children > 0
              ? `, ${booking.number_of_children} child${booking.number_of_children === 1 ? "" : "ren"}`
              : ""}
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--kifaru-background)] px-2.5 py-1 text-[11.5px] text-[var(--kifaru-primary)]">
            <i className={"h-1.5 w-1.5 rounded-full " + statusDotClass(booking.status)} /> {status.label}
          </span>
          {payment && booking.payment_status && (
            <span className={"inline-flex rounded-full border bg-transparent px-2.5 py-1 text-[11.5px] " + paymentBadgeClass(booking.payment_status)}>
              {payment.label}
            </span>
          )}
          <span className="inline-flex rounded-full border border-dashed border-black/10 bg-transparent px-2.5 py-1 font-mono text-[11.5px] text-[var(--kifaru-body)]">
            {booking.booking_reference}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end justify-between gap-4 self-stretch max-sm:w-full max-sm:items-stretch max-sm:border-t max-sm:border-black/10 max-sm:pt-4">
        <span className="font-mono text-sm font-semibold text-[var(--kifaru-primary)]">{formatEUR(booking.total_amount)}</span>
        <div className="flex flex-wrap justify-end gap-2 max-sm:w-full">
          {context === "admin" ? (
            <button type="button" className={`${buttonBase} border-0 bg-[var(--kifaru-primary)] text-white`} onClick={() => onOpen?.(booking.id)}>View booking</button>
          ) : <>
          {showPayment && (
            <button className={`${buttonBase} border-0 bg-[var(--kifaru-primary)] text-white`} onClick={() => onOpen?.(booking.id)}>Pay in full</button>
          )}
          {showCancel && (
            <button className={`${buttonBase} border border-[color:color-mix(in_srgb,var(--kifaru-danger)_35%,transparent)] text-[var(--kifaru-danger)]`} onClick={() => onOpen?.(booking.id)}>Cancel booking</button>
          )}
          {!showPayment && !showCancel && (
            <button className={`${buttonBase} border-0 bg-[var(--kifaru-primary)] text-white`} onClick={() => onOpen?.(booking.id)}>View stay</button>
          )}
          </>}
        </div>
      </div>
    </article>
  );
}
