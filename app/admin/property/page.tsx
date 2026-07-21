const propertyRows = [
  { name: "Kifaru Ridge Villa", location: "Nanyuki", status: "Published", rooms: 6 },
  { name: "Savannah Garden Suite", location: "Naivasha", status: "Draft", rooms: 3 },
  { name: "Acacia Family Lodge", location: "Maasai Mara", status: "Published", rooms: 8 },
];

export default function AdminPropertyPage() {
  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">Properties</h1>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">Review listings, room counts, and publication status.</p>
      </div>

      <div className="overflow-hidden rounded-lg border border-black/10 bg-white/70 shadow-sm">
        <div className="grid grid-cols-[1.4fr_1fr_1fr_80px] gap-4 border-b border-black/10 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--kifaru-body)] max-md:hidden">
          <span>Property</span>
          <span>Location</span>
          <span>Status</span>
          <span>Rooms</span>
        </div>
        {propertyRows.map((property) => (
          <article className="grid grid-cols-[1.4fr_1fr_1fr_80px] gap-4 border-b border-black/5 px-5 py-4 last:border-b-0 max-md:grid-cols-1" key={property.name}>
            <strong className="text-sm text-[var(--kifaru-primary)]">{property.name}</strong>
            <span className="text-sm text-[var(--kifaru-body)]">{property.location}</span>
            <span className="text-sm text-[var(--kifaru-nature)]">{property.status}</span>
            <span className="text-sm font-semibold text-[var(--kifaru-primary)]">{property.rooms}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
