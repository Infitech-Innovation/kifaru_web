const reports = [
  { label: "Occupancy", value: "82%", detail: "Average across active listings" },
  { label: "Revenue", value: "KES 1.8M", detail: "Collected full payments" },
  { label: "Guest rating", value: "4.8", detail: "Average review score" },
];

export default function AdminReportsPage() {
  return (
    <section className="admin-page mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">Reports</h1>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">View performance snapshots for bookings, payments, and guests.</p>
      </div>

      <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-1">
        {reports.map((report) => (
          <article className="rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm" key={report.label}>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--kifaru-body)]">{report.label}</p>
            <p className="m-0 text-3xl font-bold text-[var(--kifaru-primary)]">{report.value}</p>
            <p className="mt-2 text-sm text-[var(--kifaru-body)]">{report.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
