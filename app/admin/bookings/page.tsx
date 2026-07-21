const bookings = [
  { guest: "Amina Wanjiku", property: "Kifaru Ridge Villa", dates: "Jul 24 - Jul 28", status: "Confirmed" },
  { guest: "David Kimani", property: "Savannah Garden Suite", dates: "Aug 02 - Aug 05", status: "Pending" },
  { guest: "Lydia Otieno", property: "Acacia Family Lodge", dates: "Aug 14 - Aug 19", status: "Confirmed" },
];

export default function AdminBookingsPage() {
  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">Bookings</h1>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">Track current reservations and booking status.</p>
      </div>

      <div className="space-y-3">
        {bookings.map((booking) => (
          <article className="grid grid-cols-[1fr_1fr_160px_120px] items-center gap-4 rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm max-lg:grid-cols-2 max-sm:grid-cols-1" key={`${booking.guest}-${booking.dates}`}>
            <strong className="text-sm text-[var(--kifaru-primary)]">{booking.guest}</strong>
            <span className="text-sm text-[var(--kifaru-body)]">{booking.property}</span>
            <span className="text-sm text-[var(--kifaru-body)]">{booking.dates}</span>
            <span className="rounded-full bg-[var(--kifaru-chip)] px-3 py-1 text-center text-xs font-semibold uppercase tracking-[0.08em] text-[var(--kifaru-primary)]">{booking.status}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
