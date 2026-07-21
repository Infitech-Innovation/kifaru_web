const galleryItems = [
  { title: "Exterior", count: 18 },
  { title: "Suites", count: 26 },
  { title: "Dining", count: 12 },
  { title: "Experiences", count: 15 },
];

export default function AdminGalleryPage() {
  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">Gallery</h1>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">Organize property photography and visual categories.</p>
      </div>

      <div className="grid grid-cols-4 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {galleryItems.map((item) => (
          <article className="rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm" key={item.title}>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--kifaru-body)]">{item.title}</p>
            <p className="m-0 text-3xl font-bold text-[var(--kifaru-primary)]">{item.count}</p>
            <p className="mt-2 text-sm text-[var(--kifaru-body)]">Images uploaded</p>
          </article>
        ))}
      </div>
    </section>
  );
}
