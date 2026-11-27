"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Suspense, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Receipt,
  RefreshCw,
  Search,
  Smartphone,
  Wallet,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import TransactionDrawer from "@/features/admin/transaction/TransactionDrawer";
import PaymentDialog from "@/features/admin/transaction/PaymentDialog";
import { useAdminPayments } from "@/hooks/useAdminPayments";
import { cn } from "@/lib/utils";
import type { Payment, PaymentMethod, PaymentStatus } from "@/types/payment.types";
import type { AdminTransaction } from "@/types/transaction.types";

type StatusFilter = "all" | PaymentStatus | "partial" | "refunded";
type MethodFilter = "all" | PaymentMethod | "bank_transfer";

interface TransactionsSearch {
  page: number;
  status: StatusFilter;
  method: MethodFilter;
  q: string;
}

const statusFilters: StatusFilter[] = ["all", "completed", "pending", "failed", "partial", "refunded"];
const methodFilters: MethodFilter[] = ["all", "card", "mpesa", "bank_transfer"];

const parseSearch = (searchParams: URLSearchParams): TransactionsSearch => {
  const rawPage = Number(searchParams.get("page") ?? 1);
  const rawStatus = searchParams.get("status") as StatusFilter | null;
  const rawMethod = searchParams.get("method") as MethodFilter | null;

  return {
    page: Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1,
    status: rawStatus && statusFilters.includes(rawStatus) ? rawStatus : "all",
    method: rawMethod && methodFilters.includes(rawMethod) ? rawMethod : "all",
    q: searchParams.get("q") ?? "",
  };
};

const paymentsHref = ({ page, status, method, q }: TransactionsSearch) => {
  const params = new URLSearchParams({
    page: String(page),
    status,
    method,
    q,
  });

  return `/admin/payments?${params.toString()}`;
};

const formatEUR = (amount: string) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "—";

  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatPaymentAmount = (amount: string, currency: string) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "—";
  try { return new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(value); }
  catch { return `${amount} ${currency}`; }
};

const formatDate = (isoDate: string) => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const toAdminTransaction = (payment: Payment): AdminTransaction => ({
  ...payment,
  booking_reference: `#${payment.booking}`,
  guest_name: "Guest unavailable",
  property_name: "Property unavailable",
});

const STATUS_META: Record<
  PaymentStatus,
  { label: string; icon: LucideIcon; chip: string }
> = {
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    chip: "border-[#e3dbce] bg-[#eeeee9] text-[#3f4a3c]",
  },
  pending: {
    label: "Pending",
    icon: Clock3,
    chip: "border-[#e3dbce] bg-[#f1ece3] text-[#3f4a3c]",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    chip: "border-[#efd9d5] bg-[#f1ece3] text-[#9b5042]",
  },
};

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status as PaymentStatus] ?? { label: status === "partial" ? "Partial" : status === "refunded" ? "Refunded" : status, icon: Clock3, chip: "border-[#e3dbce] bg-[#f1ece3] text-[#3f4a3c]" };
  const Icon = meta.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold",
        meta.chip,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

function MethodCell({ payment }: { payment: Payment }) {
  if ((payment.payment_method as string) === "bank_transfer") return <span className="font-semibold">Bank transfer</span>;
  if (payment.payment_method === "mpesa") {
    return (
      <span className="inline-flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#eeeee9] text-[#3f4a3c]">
          <Smartphone className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-[#1c1c1c]">M-Pesa</span>
          <span className="mt-0.5 block truncate text-xs text-[#6b6b6b]">
            {payment.mpesa_phone_number ?? "Mobile money"}
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#eeeee9] text-[#3f4a3c]">
        <CreditCard className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-[#1c1c1c]">
          {payment.card_type ?? "Card"}
        </span>
        <span className="mt-0.5 block text-xs text-[#6b6b6b]">
          {payment.card_number_last4
            ? `Ending ${payment.card_number_last4}`
            : "Card payment"}
        </span>
      </span>
    </span>
  );
}

function TransactionsPageContent() {
  const searchParams = useSearchParams();
  const { page, status, method, q } = parseSearch(searchParams);
  const [selected, setSelected] = useState<AdminTransaction | null>(null);
  const [paymentDialog, setPaymentDialog] = useState<{ id?: number } | null>(null);

  const {
    data: pageData,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAdminPayments(page);
  const transactions = useMemo(
    () => (pageData?.results ?? []).map(toAdminTransaction),
    [pageData],
  );

  const totals = useMemo(() => {
    const completed = transactions
      .filter((payment) => payment.payment_status === "completed" && payment.currency === "EUR")
      .reduce((sum, payment) => sum + Number(payment.amount), 0);

    return {
      completed,
      count: pageData?.count ?? 0,
      pending: transactions.filter(
        (payment) => payment.payment_status === "pending",
      ).length,
      failed: transactions.filter(
        (payment) => payment.payment_status === "failed",
      ).length,
    };
  }, [pageData?.count, transactions]);

  return (
    <main className="admin-page mx-auto w-full space-y-6 pb-10 text-[#1c1c1c]">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">
            Finance <span className="mx-1.5 text-[#6b6b6b]">/</span> Payments
          </p>
          <h1 className="m-0 font-serif font-semibold tracking-[-0.035em] text-[#1c1c1c]">
            Transactions
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b6b6b]">
            Review payments, follow their status, and open a
            transaction for details.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#6b6b6b]">
          <button type="button" onClick={() => setPaymentDialog({})} className="rounded-lg bg-[#3f4a3c] px-4 py-2 text-sm font-semibold text-white">Record payment</button>
        </div>
      </header>

      <section
        aria-label="Transaction summary"
        className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4"
      >
        <SummaryCard
          icon={Wallet}
          label="Collected"
          detail="Completed EUR payments on this page"
          value={formatEUR(totals.completed.toFixed(2))}
          tone="bg-[#eeeee9] text-[#3f4a3c]"
        />
        <SummaryCard
          icon={Receipt}
          label="Transactions"
          detail="Across all pages"
          value={new Intl.NumberFormat("en-KE").format(totals.count)}
          tone="bg-[#eeeee9] text-[#3f4a3c]"
        />
        <SummaryCard
          icon={Clock3}
          label="Pending"
          detail="On this page"
          value={String(totals.pending)}
          tone="bg-[#f1ece3] text-[#3f4a3c]"
        />
        <SummaryCard
          icon={XCircle}
          label="Failed"
          detail="On this page"
          value={String(totals.failed)}
          tone="bg-[#f1ece3] text-[#9b5042]"
        />
      </section>

      <section className="overflow-hidden rounded-md border border-[#e3dbce] bg-white shadow-[0_8px_24px_rgba(34,48,37,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#e3dbce] bg-[#faf8f5] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6b6b6b]">
                <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                  Transaction
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold">
                  Method
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold">
                  Booking
                </th>
                <th scope="col" className="px-4 py-3.5 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-4 py-3.5 text-right font-semibold">
                  Amount
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eff0eb]">
              {isPending ? (
                <tr>
                  <td colSpan={6} className="px-5 py-4 sm:px-6"><LoadingSkeleton label="Loading transactions" variant="list" /></td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center sm:px-6">
                    <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-[#f1ece3] text-[#9b5042]">
                      <Receipt className="size-5" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#1c1c1c]">
                      Unable to load transactions
                    </p>
                    <p className="mt-1 text-xs text-[#6b6b6b]">
                      Check your connection and try again.
                    </p>
                    <button
                      type="button"
                      onClick={() => void refetch()}
                      disabled={isFetching}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#e3dbce] bg-white px-3 py-2 text-xs font-semibold text-[#3f4a3c] transition hover:bg-[#faf8f5] disabled:opacity-60"
                    >
                      <RefreshCw
                        className={cn("size-3.5", isFetching && "animate-spin")}
                        aria-hidden="true"
                      />
                      Try again
                    </button>
                  </td>
                </tr>
              ) : (
                transactions.map((payment) => (
                  <tr
                    key={payment.id}
                    tabIndex={0}
                    onClick={() => setSelected(payment)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelected(payment);
                      }
                    }}
                    className="cursor-pointer outline-none transition-colors hover:bg-[#faf8f5] focus-visible:bg-[#eeeee9]"
                    aria-label={`View transaction ${payment.transaction_id}`}
                  >
                    <td className="max-w-[260px] px-5 py-4 sm:px-6">
                      <span className="block truncate font-semibold text-[#1c1c1c]">
                        {payment.paystack_reference ||
                          payment.transaction_id ||
                          `Payment ${payment.id}`}
                      </span>
                      <span className="mt-1 block truncate font-mono text-[11px] text-[#6b6b6b]">
                        ID {payment.id} · {payment.transaction_id}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <MethodCell payment={payment} />
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-medium text-[#6b6b6b]">
                        #{payment.booking}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={payment.payment_status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right font-semibold tabular-nums text-[#1c1c1c]">
                      {formatPaymentAmount(payment.amount, payment.currency)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-[#6b6b6b] sm:px-6">
                      {formatDate(payment.created_at)}
                    </td>
                  </tr>
                ))
              )}
              {!isPending && !isError && transactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center sm:px-6">
                    <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-[#eeeee9] text-[#6b6b6b]">
                      <Search className="size-5" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#1c1c1c]">
                      No transactions found
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="flex flex-col gap-3 border-t border-[#e3dbce] bg-[#faf8f5] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-xs text-[#6b6b6b]">
            Showing {transactions.length} on this page
            <span className="mx-2 text-[#6b6b6b]">·</span>
            {new Intl.NumberFormat("en-KE").format(totals.count)} total records
          </p>
          <div className="flex items-center gap-2">
            <Link
              href={paymentsHref({ page: page - 1, status, method, q })}
              aria-disabled={!pageData?.previous || isPending}
              tabIndex={!pageData?.previous || isPending ? -1 : undefined}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e3dbce] bg-white px-3 text-xs font-semibold text-[#6b6b6b] transition hover:bg-[#faf8f5]",
                (!pageData?.previous || isPending) &&
                  "pointer-events-none opacity-40",
              )}
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Previous
            </Link>
            <span className="px-1 text-xs font-medium tabular-nums text-[#6b6b6b]">
              Page {page}
            </span>
            <Link
              href={paymentsHref({ page: page + 1, status, method, q })}
              aria-disabled={!pageData?.next || isPending}
              tabIndex={!pageData?.next || isPending ? -1 : undefined}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e3dbce] bg-white px-3 text-xs font-semibold text-[#6b6b6b] transition hover:bg-[#faf8f5]",
                (!pageData?.next || isPending) &&
                  "pointer-events-none opacity-40",
              )}
            >
              Next
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </footer>
      </section>

      {selected && (
        <TransactionDrawer
          transaction={selected}
          open
          onEdit={() => { setPaymentDialog({ id: selected.id }); setSelected(null); }}
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        />
      )}
      {paymentDialog && <PaymentDialog id={paymentDialog.id} onClose={() => setPaymentDialog(null)} />}
    </main>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  detail,
  value,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  detail: string;
  value: string;
  tone: string;
}) {
  return (
    <article className="flex items-start justify-between gap-4 rounded-md border border-[#e3dbce] bg-white p-5 shadow-[0_8px_24px_rgba(34,48,37,0.035)]">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#6b6b6b]">{label}</p>
        <p className="mt-2 truncate text-xl font-semibold tabular-nums tracking-tight text-[#1c1c1c]">
          {value}
        </p>
        <p className="mt-1 text-xs leading-5 text-[#6b6b6b]">{detail}</p>
      </div>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          tone,
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
    </article>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-page mx-auto w-full space-y-6 pb-10">
          <div className="h-32 animate-pulse rounded-md bg-white/70" />
          <div className="h-28 animate-pulse rounded-md bg-white/70" />
          <div className="h-[420px] animate-pulse rounded-md bg-white/70" />
        </main>
      }
    >
      <TransactionsPageContent />
    </Suspense>
  );
}
