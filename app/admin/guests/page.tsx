const guests = [
  { name: "Amina Wanjiku", email: "amina@example.com", stays: 4 },
  { name: "David Kimani", email: "david@example.com", stays: 1 },
  { name: "Lydia Otieno", email: "lydia@example.com", stays: 3 },
];

export default function AdminGuestsPage() {
  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">Guests</h1>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">Manage guest records and stay history.</p>
      </div>

      <div className="space-y-3">
        {guests.map((guest) => (
          <article className="grid grid-cols-[1fr_1fr_120px] items-center gap-4 rounded-lg border border-black/10 bg-white/70 p-5 shadow-sm max-md:grid-cols-1" key={guest.email}>
            <strong className="text-sm text-[var(--kifaru-primary)]">{guest.name}</strong>
            <span className="text-sm text-[var(--kifaru-body)]">{guest.email}</span>
            <span className="text-sm font-semibold text-[var(--kifaru-primary)]">{guest.stays} stays</span>
          </article>
        ))}
      </div>
    </section>
  );
}
