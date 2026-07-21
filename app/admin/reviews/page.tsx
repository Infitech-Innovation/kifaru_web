const reviews = [
  { guest: "Amina Wanjiku", rating: "5.0", note: "Excellent service and peaceful rooms." },
  { guest: "Lydia Otieno", rating: "4.8", note: "Loved the breakfast and guided drive." },
  { guest: "Noah Mwangi", rating: "4.6", note: "Beautiful property with attentive staff." },
];

export default function AdminReviewsPage() {
  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">Reviews</h1>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">Read recent guest feedback and ratings.</p>
      </div>

      <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-1">
        {reviews.map((review) => (
          <article className="rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm" key={review.guest}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <strong className="text-sm text-[var(--kifaru-primary)]">{review.guest}</strong>
              <span className="rounded-full bg-[var(--kifaru-chip)] px-3 py-1 text-xs font-bold text-[var(--kifaru-primary)]">{review.rating}</span>
            </div>
            <p className="m-0 text-sm leading-6 text-[var(--kifaru-body)]">{review.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
