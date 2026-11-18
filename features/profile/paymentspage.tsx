import { BOOKINGS, PAYMENT_META } from "@/data/bookings";
import type { Booking } from "@/data/bookings";
import { PAYMENT_STATUS_CLASS, PAYMENT_SUMMARY_CONFIG, type PaymentSummaryKey } from "@/data/payments";
import "./payments.css";

type PaymentSummary = {
  label: string;
  value: string;
  detail: string;
};

function formatEUR(amount: string | number) {
  return "\u20ac" + Number(amount).toLocaleString("en-IE");
}

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function paymentReference(booking: Booking) {
  return booking.booking_reference.replace("KFR", "PAY");
}

function isPayable(booking: Booking) {
  return (
    (booking.payment_status === "pending" ||
      booking.payment_status === "failed") &&
    booking.status !== "cancelled"
  );
}

function isReceiptable(booking: Booking) {
  return booking.payment_status === "completed";
}

function PaymentRow({ booking, compact = false }: { booking: Booking; compact?: boolean }) {
  const paymentStatus = booking.payment_status;

  return (
    <article className="grid grid-cols-[minmax(0,1.4fr)_minmax(130px,0.5fr)_minmax(120px,0.4fr)_auto] items-center gap-3.5 rounded-lg border border-black/10 bg-white/70 p-4 shadow-sm max-lg:grid-cols-1">
      <div className="min-w-0">
        <h3 className="break-words text-[var(--kifaru-primary)]">{booking.property_name}</h3>
        <p className="mt-1 text-xs leading-5 text-[var(--kifaru-body)]">
          {compact ? `${formatDate(booking.check_in)} - ${formatDate(booking.check_out)}` : `${booking.property_location} - ${formatDate(booking.check_in)}`}
        </p>
        <span className="mt-1 block font-mono text-[11px] leading-4 text-[var(--kifaru-body)]">{paymentReference(booking)}</span>
      </div>
      {paymentStatus ? (
        <span className={"w-fit rounded-full border px-2.5 py-1 text-[11px] font-medium leading-4 whitespace-nowrap " + PAYMENT_STATUS_CLASS[paymentStatus]}>
          {PAYMENT_META[paymentStatus].label}
        </span>
      ) : (
        <span className="w-fit rounded-full border px-2.5 py-1 text-[11px] leading-4 whitespace-nowrap">
          Payment status unavailable
        </span>
      )}
      <span className="text-right text-[15px] font-semibold leading-5 tabular-nums whitespace-nowrap text-[var(--kifaru-primary)] max-lg:text-left">{formatEUR(booking.total_amount)}</span>
      <div className="flex justify-end gap-2 max-lg:justify-start max-lg:flex-wrap">
        {isPayable(booking) && <button className="rounded-lg border-0 bg-[var(--kifaru-primary)] px-3 py-2 text-xs font-medium leading-5 whitespace-nowrap text-white max-sm:w-full">Pay in full</button>}
        {isReceiptable(booking) && <button className="rounded-lg border border-black/10 bg-transparent px-3 py-2 text-xs font-medium leading-5 whitespace-nowrap text-[var(--kifaru-body)] max-sm:w-full">Download receipt</button>}
        <button className="rounded-lg border border-black/10 bg-transparent px-3 py-2 text-xs font-medium leading-5 whitespace-nowrap text-[var(--kifaru-body)] max-sm:w-full">View</button>
      </div>
    </article>
  );
}

export default function MyPaymentsPage() {
  const paidBookings = BOOKINGS.filter((booking) => booking.payment_status === "completed");
  const unpaidBookings = BOOKINGS.filter(isPayable);
  const failedBookings = BOOKINGS.filter((booking) => booking.payment_status === "failed");

  const paidTotal = paidBookings.reduce((total, booking) => total + Number(booking.total_amount), 0);
  const fullPaymentDueTotal = unpaidBookings.reduce((total, booking) => total + Number(booking.total_amount), 0);

  const summaryValue: Record<PaymentSummaryKey, Omit<PaymentSummary, "label">> = {
    paid: {
      value: formatEUR(paidTotal),
      detail: `${paidBookings.length} booking${paidBookings.length === 1 ? "" : "s"} paid in full`,
    },
    due: {
      value: formatEUR(fullPaymentDueTotal),
      detail: `${unpaidBookings.length} full booking payment${unpaidBookings.length === 1 ? "" : "s"} due`,
    },
    issues: {
      value: String(failedBookings.length),
      detail: "Failed or interrupted payments",
    },
  };

  const summaries: PaymentSummary[] = PAYMENT_SUMMARY_CONFIG.map((summary) => ({
    label: summary.label,
    ...summaryValue[summary.key],
  }));

  return (
    <main className="profile-payments mx-auto max-w-[1040px] px-4 py-8 sm:px-7">
      <section className="mb-6 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-1 text-xs font-medium text-[var(--kifaru-accent)]">Payments</p>
          <h1 className="text-[var(--kifaru-primary)]">My payments</h1>
          <p className="mt-2 max-w-xl text-[13px] leading-5 text-[var(--kifaru-body)]">Track full booking payments, receipts, and payment issues for your Kifaru stays.</p>
        </div>
        <button className="rounded-lg border-0 bg-[var(--kifaru-accent)] px-4 py-2.5 text-[13px] font-medium leading-5 whitespace-nowrap text-[#201404] max-sm:w-full">
          Pay booking in full
        </button>
      </section>

      <section className="mb-5 grid grid-cols-3 gap-3 max-md:grid-cols-1" aria-label="Payment summary">
        {summaries.map((summary) => (
          <div className="rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm" key={summary.label}>
            <p className="mb-2 text-xs font-medium text-[var(--kifaru-body)]">{summary.label}</p>
            <p className="break-words text-2xl font-semibold leading-tight tracking-tight tabular-nums text-[var(--kifaru-primary)]">{summary.value}</p>
            <p className="mt-1.5 text-xs leading-5 text-[var(--kifaru-body)]">{summary.detail}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-5">
        <section className="rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <p className="mb-1 text-[11px] font-medium text-[var(--kifaru-accent)]">Next actions</p>
              <h2 className="text-[var(--kifaru-primary)]">Full payments due</h2>
            </div>
            <p className="mt-0.5 shrink-0 text-right text-xs leading-5 tabular-nums text-[var(--kifaru-body)] max-sm:text-left">{unpaidBookings.length} open</p>
          </div>

          <div className="flex flex-col gap-2.5">
            {unpaidBookings.length === 0 ? (
              <div className="rounded-lg border border-dashed border-black/10 px-5 py-7 text-center text-[var(--kifaru-body)]">No full payments due.</div>
            ) : (
              unpaidBookings.map((booking) => <PaymentRow booking={booking} compact key={booking.id} />)
            )}
          </div>
        </section>

        <section className="rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <p className="mb-1 text-[11px] font-medium text-[var(--kifaru-accent)]">History</p>
              <h2 className="text-[var(--kifaru-primary)]">Payment records</h2>
            </div>
            <p className="mt-0.5 shrink-0 text-right text-xs leading-5 tabular-nums text-[var(--kifaru-body)] max-sm:text-left">{BOOKINGS.length} total</p>
          </div>

          <div className="flex flex-col gap-2.5">
            {BOOKINGS.map((booking) => <PaymentRow booking={booking} key={booking.booking_reference} />)}
          </div>
        </section>
      </div>
    </main>
  );
}
