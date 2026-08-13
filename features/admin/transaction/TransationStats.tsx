import { AlertCircle, CheckCircle2, Clock, CreditCard, Landmark, WalletCards } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface TransactionStats {
  total: number;
  completed: number;
  pending: number;
  failed: number;
  card: number;
  mpesa: number;
}

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent: string;
  iconBg: string;
}

function StatCard({ label, value, icon: Icon, accent, iconBg }: StatCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-black/10 bg-white p-4 shadow-sm">
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}>
        <Icon className={`h-5 w-5 ${accent}`} />
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--kifaru-body)]">{label}</p>
        <p className="text-xl font-bold text-[var(--kifaru-primary)]">{value}</p>
      </div>
    </div>
  );
}

export default function TransactionStatsCards({ stats }: { stats: TransactionStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      <StatCard label="Total" value={stats.total} icon={WalletCards} accent="text-[var(--kifaru-primary)]" iconBg="bg-[var(--kifaru-surface)]" />
      <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} accent="text-[var(--kifaru-nature)]" iconBg="bg-[color:color-mix(in_srgb,var(--kifaru-nature)_12%,white)]" />
      <StatCard label="Pending" value={stats.pending} icon={Clock} accent="text-[var(--kifaru-primary)]" iconBg="bg-[var(--kifaru-chip)]" />
      <StatCard label="Failed" value={stats.failed} icon={AlertCircle} accent="text-[var(--kifaru-danger)]" iconBg="bg-[color:color-mix(in_srgb,var(--kifaru-danger)_10%,white)]" />
      <StatCard label="Card" value={stats.card} icon={CreditCard} accent="text-[var(--kifaru-nature)]" iconBg="bg-[color:color-mix(in_srgb,var(--kifaru-nature)_10%,white)]" />
      <StatCard label="M-Pesa" value={stats.mpesa} icon={Landmark} accent="text-[var(--kifaru-accent)]" iconBg="bg-[color:color-mix(in_srgb,var(--kifaru-accent)_16%,white)]" />
    </div>
  );
}
