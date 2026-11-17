
"use client";

import { Suspense, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Receipt,
  Search,
  Smartphone,
  Wallet,
  XCircle,
} from "lucide-react";

import type { Payment, PaymentMethod, PaymentStatus } from "@/types/payment.types";
import type { AdminTransaction } from "@/types/transaction.types";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import TransactionDrawer from "@/features/admin/transaction/TransactionDrawer";
import { useAdminPayments } from "@/hooks/useAdminPayments";

type StatusFilter = "all" | PaymentStatus;
type MethodFilter = "all" | PaymentMethod;

interface TransactionsSearch {
  page: number;
  status: StatusFilter;
  method: MethodFilter;
  q: string;
}

const statusFilters: StatusFilter[] = ["all", "completed", "pending", "failed"];
const methodFilters: MethodFilter[] = ["all", "card", "mpesa"];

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

const formatKES = (amount: string, currency: string) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(Number(amount));

const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoDate));

const toAdminTransaction = (payment: Payment): AdminTransaction => ({
  ...payment,
  booking_reference: `#${payment.booking}`,
  guest_name: "Guest unavailable",
  property_name: "Property unavailable",
});

const STATUS_META: Record<
  PaymentStatus,
  { label: string; icon: typeof CheckCircle2; chip: string }
> = {
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    chip: "bg-success/20 text-success-foreground",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    chip: "bg-warning/30 text-warning-foreground",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    chip: "bg-destructive/15 text-destructive",
  },
};

function StatusBadge({ status }: { status: PaymentStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        meta.chip,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {meta.label}
    </span>
  );
}

function MethodCell({ payment }: { payment: Payment }) {
  if (payment.payment_method === "mpesa") {
    return (
      <span className="inline-flex items-center gap-2 text-sm">
        <span className="flex size-8 items-center justify-center rounded-lg bg-success/20 text-success-foreground">
          <Smartphone className="size-4" aria-hidden />
        </span>
        <span>
          <span className="block font-medium">M-Pesa</span>
          <span className="block text-xs text-muted-foreground">
            {payment.mpesa_phone_number ?? "—"}
          </span>
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className="flex size-8 items-center justify-center rounded-lg bg-info/25 text-info-foreground">
        <CreditCard className="size-4" aria-hidden />
      </span>
      <span>
        <span className="block font-medium">
          {payment.card_type ?? "Card"} •• {payment.card_number_last4 ?? "----"}
        </span>
        <span className="block text-xs text-muted-foreground">Card payment</span>
      </span>
    </span>
  );
}

function TransactionsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { page, status, method, q } = parseSearch(searchParams);
  const [selected, setSelected] = useState<AdminTransaction | null>(null);

  const { data: pageData, isPending, isError, refetch } = useAdminPayments(page);
  const transactions = useMemo(
    () => (pageData?.results ?? []).map(toAdminTransaction),
    [pageData],
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return transactions.filter((p) => {
      if (status !== "all" && p.payment_status !== status) return false;
      if (method !== "all" && p.payment_method !== method) return false;
      if (!query) return true;
      return [
        p.transaction_id,
        p.booking_reference,
        p.guest_name,
        p.property_name,
        p.paystack_reference,
        p.mpesa_receipt_number ?? "",
        p.mpesa_phone_number ?? "",
        p.card_number_last4 ?? "",
        String(p.booking),
        String(p.id),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [transactions, status, method, q]);

  const totals = useMemo(() => {
    const completed = transactions
      .filter((p) => p.payment_status === "completed")
      .reduce((sum, p) => sum + Number(p.amount), 0);
    return {
      completed,
      count: pageData?.count ?? 0,
      pending: transactions.filter((p) => p.payment_status === "pending")
        .length,
      failed: transactions.filter((p) => p.payment_status === "failed")
        .length,
    };
  }, [pageData?.count, transactions]);

  const updateSearch = (patch: Partial<TransactionsSearch>) => {
    router.push(
      paymentsHref({
        page,
        status,
        method,
        q,
        ...patch,
      }),
    );
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Payments</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every card and M-Pesa payment across your bookings.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={q}
            onChange={(e) => updateSearch({ q: e.target.value })}
            placeholder="Search reference, receipt, phone…"
            aria-label="Search transactions"
            className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
          />
        </div>
      </header>

      <section
        aria-label="Transaction summary"
        className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        <SummaryCard
          icon={<Wallet className="size-4" aria-hidden />}
          label="Collected (this page)"
          value={formatKES(totals.completed.toFixed(2), "KES")}
        />
        <SummaryCard
          icon={<Receipt className="size-4" aria-hidden />}
          label="Total transactions"
          value={String(totals.count ?? 0)}
        />
        <SummaryCard
          icon={<Clock className="size-4" aria-hidden />}
          label="Pending here"
          value={String(totals.pending)}
        />
        <SummaryCard
          icon={<XCircle className="size-4" aria-hidden />}
          label="Failed here"
          value={String(totals.failed)}
        />
      </section>

      <nav aria-label="Filter transactions" className="mt-6 flex flex-wrap gap-2">
        <FilterGroup
          label="Status"
          value={status}
          options={[
            { value: "all", label: "All" },
            { value: "completed", label: "Completed" },
            { value: "pending", label: "Pending" },
            { value: "failed", label: "Failed" },
          ]}
          onChange={(v) => updateSearch({ status: v as StatusFilter })}
        />
        <FilterGroup
          label="Method"
          value={method}
          options={[
            { value: "all", label: "All methods" },
            { value: "card", label: "Card" },
            { value: "mpesa", label: "M-Pesa" },
          ]}
          onChange={(v) => updateSearch({ method: v as MethodFilter })}
        />
      </nav>

      <section className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-semibold">Transaction</th>
                <th scope="col" className="px-4 py-3 font-semibold">Method</th>
                <th scope="col" className="px-4 py-3 font-semibold">Booking</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Amount</th>
                <th scope="col" className="px-4 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    Loading transactions…
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-destructive">
                    Unable to load transactions.{" "}
                    <button type="button" className="underline" onClick={() => refetch()}>
                      Try again
                    </button>
                  </td>
                </tr>
              ) : filtered.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-muted/40"
                >
                  <td className="px-4 py-3">
                    <span className="block font-mono text-xs font-medium">
                      {p.paystack_reference}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      #{p.id} · {p.transaction_id}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <MethodCell payment={p} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">#{p.booking}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.payment_status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatKES(p.amount, p.currency)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(p.created_at)}
                  </td>
                </tr>
              ))}
              {!isPending && !isError && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-sm text-muted-foreground"
                  >
                    No transactions match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="flex items-center justify-between border-t border-border px-4 py-3 text-sm">
          <span className="text-muted-foreground">
            Page {page} · {pageData?.count ?? 0} total
          </span>
          <div className="flex gap-2">
            <Link
              href={paymentsHref({ page: page - 1, status, method, q })}
              aria-disabled={!pageData?.previous}
              className={cn(
                "inline-flex items-center gap-1 rounded-md border border-input px-3 py-1.5 font-medium transition-colors hover:bg-accent",
                !pageData?.previous && "pointer-events-none opacity-40",
              )}
            >
              <ArrowLeft className="size-4" aria-hidden /> Prev
            </Link>
            <Link
              href={paymentsHref({ page: page + 1, status, method, q })}
              aria-disabled={!pageData?.next}
              className={cn(
                "inline-flex items-center gap-1 rounded-md border border-input px-3 py-1.5 font-medium transition-colors hover:bg-accent",
                !pageData?.next && "pointer-events-none opacity-40",
              )}
            >
              Next <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </footer>
      </section>

      {selected && (
        <TransactionDrawer
          transaction={selected}
          open
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        />
      )}
    </main>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p className="mt-2 text-xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function FilterGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
      <span className="px-2 text-xs font-medium text-muted-foreground">
        {label}
      </span>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          aria-pressed={value === opt.value}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
            value === opt.value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="text-sm text-muted-foreground">Loading transactions…</div>
        </main>
      }
    >
      <TransactionsPageContent />
    </Suspense>
  );
}

