"use client";

import { Calendar, CreditCard, Hash, Landmark, Receipt, User, X } from "lucide-react";

import StatusBadge from "@/features/admin/transaction/StatusBadge";
import type { AdminTransaction } from "@/types/transaction.types";

interface TransactionDrawerProps {
  transaction: AdminTransaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
}

function formatMoney(transaction: AdminTransaction) {
  const amount = Number(transaction.amount);
  if (!Number.isFinite(amount)) return "—";
  try { return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: transaction.currency,
  }).format(amount); } catch { return `${transaction.amount} ${transaction.currency}`; }
}

function formatDate(value: string | null) {
  if (!value) return "Not completed";
  return new Intl.DateTimeFormat("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function TransactionDrawer({
  transaction,
  open,
  onOpenChange,
  onEdit,
}: TransactionDrawerProps) {
  if (!open || !transaction) return null;

  const methodLabel =
    (transaction.payment_method as string) === "bank_transfer" ? "Bank transfer" : transaction.payment_method === "mpesa"
      ? `M-Pesa${transaction.mpesa_receipt_number ? ` - ${transaction.mpesa_receipt_number}` : ""}`
      : `${transaction.card_type ?? "Card"}${transaction.card_number_last4 ? ` ending ${transaction.card_number_last4}` : ""}`;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-sm" role="dialog" aria-modal="true">
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close transaction details"
        onClick={() => onOpenChange(false)}
      />
      <aside className="relative h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]">Transaction details</p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--kifaru-primary)]">{transaction.transaction_id}</h2>
            <p className="mt-1 text-sm text-[var(--kifaru-body)]">{transaction.paystack_reference}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-lg border border-black/10 p-2 text-[var(--kifaru-body)] transition hover:bg-[var(--kifaru-surface)]"
            aria-label="Close details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          <StatusBadge status={transaction.payment_status} />
          <button type="button" onClick={onEdit} className="ml-3 rounded-lg border border-black/10 px-3 py-1 text-sm font-semibold">Update payment</button>
        </div>

        <div className="mt-6 space-y-6">
          <DetailSection title="Booking">
            <DetailRow icon={Receipt} label="Booking reference" value={transaction.booking_reference} />
            <DetailRow icon={User} label="Guest" value={transaction.guest_name} />
            <DetailRow icon={Hash} label="Property" value={transaction.property_name} />
          </DetailSection>

          <DetailSection title="Payment">
            <DetailRow
              icon={transaction.payment_method === "mpesa" ? Landmark : CreditCard}
              label="Payment type"
              value={methodLabel}
            />
            <DetailRow icon={Receipt} label="Amount" value={formatMoney(transaction)} valueClassName="font-semibold text-[var(--kifaru-primary)]" />
            <DetailRow icon={Hash} label="Access code" value={transaction.paystack_access_code} />
          </DetailSection>

          <DetailSection title="Timeline">
            <DetailRow icon={Calendar} label="Created" value={formatDate(transaction.created_at)} />
            <DetailRow icon={Calendar} label="Completed" value={formatDate(transaction.completed_at)} />
            {transaction.failure_reason ? (
              <DetailRow icon={Hash} label="Failure reason" value={transaction.failure_reason} valueClassName="text-[var(--kifaru-danger)]" />
            ) : null}
          </DetailSection>
        </div>
      </aside>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]">{title}</h3>
      <div className="space-y-3 rounded-xl border border-black/10 bg-[var(--kifaru-surface)] p-4">{children}</div>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  valueClassName,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 text-sm text-[var(--kifaru-body)]">
        <Icon className="h-4 w-4 text-[var(--kifaru-accent)]" />
        {label}
      </div>
      <span className={`text-right text-sm text-[var(--kifaru-primary)] ${valueClassName ?? ""}`}>{value}</span>
    </div>
  );
}
