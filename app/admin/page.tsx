export default function AdminDashboardPage() {
  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">Dashboard</h1>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">Manage properties, bookings, guests, payments, reviews, and reports.</p>
      </div>

      <div className="grid grid-cols-4 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {[
          { label: "Properties", value: "12" },
          { label: "Bookings", value: "48" },
          { label: "Transactions", value: "KES 1.8M" },
          { label: "Guests", value: "326" },
        ].map((item) => (
          <article className="rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm" key={item.label}>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--kifaru-body)]">{item.label}</p>
            <p className="m-0 text-2xl font-bold text-[var(--kifaru-primary)]">{item.value}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
