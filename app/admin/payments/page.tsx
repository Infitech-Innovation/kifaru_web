const payments = [
  { reference: "KF-PAY-1042", guest: "Amina Wanjiku", amount: "KES 245,000", status: "Paid" },
  { reference: "KF-PAY-1043", guest: "David Kimani", amount: "KES 84,000", status: "Awaiting payment" },
  { reference: "KF-PAY-1044", guest: "Lydia Otieno", amount: "KES 310,000", status: "Paid" },
];

export default function AdminPaymentsPage() {
  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--kifaru-accent)]">Admin</p>
        <h1 className="m-0 font-serif text-4xl font-medium text-[var(--kifaru-primary)]">Transactions</h1>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">Monitor full payments and outstanding transactions.</p>
      </div>

      <div className="overflow-hidden rounded-lg border border-black/10 bg-white/70 shadow-sm">
        {payments.map((payment) => (
          <article className="grid grid-cols-[160px_1fr_160px_170px] items-center gap-4 border-b border-black/5 px-5 py-4 last:border-b-0 max-lg:grid-cols-2 max-sm:grid-cols-1" key={payment.reference}>
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--kifaru-body)]">{payment.reference}</span>
            <strong className="text-sm text-[var(--kifaru-primary)]">{payment.guest}</strong>
            <span className="text-sm font-semibold text-[var(--kifaru-primary)]">{payment.amount}</span>
            <span className="text-sm text-[var(--kifaru-nature)]">{payment.status}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
