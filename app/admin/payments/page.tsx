"use client";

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
import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TransactionDrawer from "@/features/admin/transaction/TransactionDrawer";
import { useAdminPayments } from "@/hooks/useAdminPayments";
import { cn } from "@/lib/utils";
import type { Payment, PaymentMethod, PaymentStatus } from "@/types/payment.types";
import type { AdminTransaction } from "@/types/transaction.types";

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

const formatKES = (amount: string, currency: string) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "—";

  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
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
    chip: "border-[#d7e8d8] bg-[#edf5ed] text-[#45674d]",
  },
  pending: {
    label: "Pending",
    icon: Clock3,
    chip: "border-[#eee2c9] bg-[#fbf6e9] text-[#8b7140]",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    chip: "border-[#efd9d5] bg-[#fbefec] text-[#9b5042]",
  },
};

function StatusBadge({ status }: { status: PaymentStatus }) {
  const meta = STATUS_META[status];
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
  if (payment.payment_method === "mpesa") {
    return (
      <span className="inline-flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#edf5ed] text-[#45674d]">
          <Smartphone className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-[#35443a]">M-Pesa</span>
          <span className="mt-0.5 block truncate text-xs text-[#879087]">
            {payment.mpesa_phone_number ?? "Mobile money"}
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#edf2f7] text-[#526e8b]">
        <CreditCard className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-[#35443a]">
          {payment.card_type ?? "Card"}
        </span>
        <span className="mt-0.5 block text-xs text-[#879087]">
          {payment.card_number_last4
            ? `Ending ${payment.card_number_last4}`
            : "Card payment"}
        </span>
      </span>
    </span>
  );
}

function TransactionsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { page, status, method, q } = parseSearch(searchParams);
  const [selected, setSelected] = useState<AdminTransaction | null>(null);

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

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();

    return transactions.filter((payment) => {
      if (status !== "all" && payment.payment_status !== status) return false;
      if (method !== "all" && payment.payment_method !== method) return false;
      if (!query) return true;

      return [
        payment.transaction_id,
        payment.booking_reference,
        payment.guest_name,
        payment.property_name,
        payment.paystack_reference,
        payment.mpesa_receipt_number ?? "",
        payment.mpesa_phone_number ?? "",
        payment.card_number_last4 ?? "",
        String(payment.booking),
        String(payment.id),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [transactions, status, method, q]);

  const totals = useMemo(() => {
    const completed = transactions
      .filter((payment) => payment.payment_status === "completed")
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

  const updateSearch = (patch: Partial<TransactionsSearch>) => {
    const resetsPage = "status" in patch || "method" in patch || "q" in patch;
    router.push(
      paymentsHref({
        page: resetsPage ? 1 : page,
        status,
        method,
        q,
        ...patch,
      }),
    );
  };

  const clearFilters = () =>
    updateSearch({ page: 1, status: "all", method: "all", q: "" });

  return (
    <main className="admin-page mx-auto w-full space-y-6 pb-10 text-[#29382f]">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#78847a]">
            Finance <span className="mx-1.5 text-[#b8bdb5]">/</span> Payments
          </p>
          <h1 className="m-0 font-serif font-semibold tracking-[-0.035em] text-[#29382f]">
            Transactions
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#78847a]">
            Review card and M-Pesa payments, follow their status, and open a
            transaction for details.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#78847a]">
          <span
            className={cn(
              "size-2 rounded-full",
              isError ? "bg-[#bd766a]" : "bg-[#6b9670]",
            )}
            aria-hidden="true"
          />
          {isError ? "Payments unavailable" : "Payments overview"}
        </div>
      </header>

      <section
        aria-label="Transaction summary"
        className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4"
      >
        <SummaryCard
          icon={Wallet}
          label="Collected"
          detail="Completed payments on this page"
          value={formatKES(totals.completed.toFixed(2), "KES")}
          tone="bg-[#edf5ed] text-[#45674d]"
        />
        <SummaryCard
          icon={Receipt}
          label="Transactions"
          detail="Across all pages"
          value={new Intl.NumberFormat("en-KE").format(totals.count)}
          tone="bg-[#edf2f7] text-[#526e8b]"
        />
        <SummaryCard
          icon={Clock3}
          label="Pending"
          detail="On this page"
          value={String(totals.pending)}
          tone="bg-[#fbf6e9] text-[#8b7140]"
        />
        <SummaryCard
          icon={XCircle}
          label="Failed"
          detail="On this page"
          value={String(totals.failed)}
          tone="bg-[#fbefec] text-[#9b5042]"
        />
      </section>

      <section className="overflow-hidden rounded-md border border-[#e7e9e2] bg-white shadow-[0_8px_24px_rgba(34,48,37,0.04)]">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#eff0eb] p-5 sm:p-6">
          <div className="min-w-0 flex-[1_1_260px]">
            <p className="text-xs font-medium text-[#849087]">
              Payment records
            </p>
            <h2 className="mt-1 font-semibold text-[#29382f]">
              Transaction activity
            </h2>
            <p className="mt-1 text-xs text-[#879087]">
              Search and filters apply to the transactions on the current page.
            </p>
          </div>

          <div className="flex min-w-0 flex-[2_1_560px] flex-wrap items-end gap-3">
            <label className="flex min-w-0 flex-[1_1_220px] flex-col gap-1">
              <span className="px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#849087]">Search</span>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#879087]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={q}
                  onChange={(event) => updateSearch({ q: event.target.value })}
                  placeholder="Search reference, receipt, phone…"
                  aria-label="Search transactions"
                  className="h-10 w-full rounded-xl border border-[#e2e6df] bg-[#fcfcfa] pl-9 pr-3 text-sm text-[#35443a] outline-none transition placeholder:text-[#9aa198] focus:border-[#9aaa99] focus:bg-white focus:ring-3 focus:ring-[#52725d]/10"
                />
              </div>
            </label>
            <FilterGroup
              label="Status"
              value={status}
              options={[
                { value: "all", label: "All" },
                { value: "completed", label: "Completed" },
                { value: "pending", label: "Pending" },
                { value: "failed", label: "Failed" },
              ]}
              onChange={(value) => updateSearch({ status: value as StatusFilter })}
            />
            <FilterGroup
              label="Method"
              value={method}
              options={[
                { value: "all", label: "All" },
                { value: "card", label: "Card" },
                { value: "mpesa", label: "M-Pesa" },
              ]}
              onChange={(value) => updateSearch({ method: value as MethodFilter })}
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#eff0eb] bg-[#fafbf8] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#879087]">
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
                  <td colSpan={6} className="px-5 py-16 text-center sm:px-6">
                    <RefreshCw
                      className="mx-auto size-5 animate-spin text-[#718d73]"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium text-[#657168]">
                      Loading transactions…
                    </p>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center sm:px-6">
                    <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-[#fbefec] text-[#9b5042]">
                      <Receipt className="size-5" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#35443a]">
                      Unable to load transactions
                    </p>
                    <p className="mt-1 text-xs text-[#879087]">
                      Check your connection and try again.
                    </p>
                    <button
                      type="button"
                      onClick={() => void refetch()}
                      disabled={isFetching}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#dfe4dc] bg-white px-3 py-2 text-xs font-semibold text-[#405d47] transition hover:bg-[#f5f7f3] disabled:opacity-60"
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
                filtered.map((payment) => (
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
                    className="cursor-pointer outline-none transition-colors hover:bg-[#fafbf8] focus-visible:bg-[#f4f7f2]"
                    aria-label={`View transaction ${payment.transaction_id}`}
                  >
                    <td className="max-w-[260px] px-5 py-4 sm:px-6">
                      <span className="block truncate font-semibold text-[#35443a]">
                        {payment.paystack_reference ||
                          payment.transaction_id ||
                          `Payment ${payment.id}`}
                      </span>
                      <span className="mt-1 block truncate font-mono text-[11px] text-[#879087]">
                        ID {payment.id} · {payment.transaction_id}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <MethodCell payment={payment} />
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-medium text-[#46544a]">
                        #{payment.booking}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={payment.payment_status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right font-semibold tabular-nums text-[#29382f]">
                      {formatKES(payment.amount, payment.currency)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-[#78847a] sm:px-6">
                      {formatDate(payment.created_at)}
                    </td>
                  </tr>
                ))
              )}
              {!isPending && !isError && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center sm:px-6">
                    <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-[#f2f4ef] text-[#718076]">
                      <Search className="size-5" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#35443a]">
                      No matching transactions
                    </p>
                    <p className="mt-1 text-xs text-[#879087]">
                      Try a different search or clear the selected filters.
                    </p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-4 rounded-lg border border-[#dfe4dc] bg-white px-3 py-2 text-xs font-semibold text-[#405d47] transition hover:bg-[#f5f7f3]"
                    >
                      Clear filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="flex flex-col gap-3 border-t border-[#eff0eb] bg-[#fcfcfa] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-xs text-[#78847a]">
            Showing {filtered.length} of {transactions.length} on this page
            <span className="mx-2 text-[#c6ccc3]">·</span>
            {new Intl.NumberFormat("en-KE").format(totals.count)} total records
          </p>
          <div className="flex items-center gap-2">
            <Link
              href={paymentsHref({ page: page - 1, status, method, q })}
              aria-disabled={!pageData?.previous || isPending}
              tabIndex={!pageData?.previous || isPending ? -1 : undefined}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#dfe4dc] bg-white px-3 text-xs font-semibold text-[#46544a] transition hover:bg-[#f5f7f3]",
                (!pageData?.previous || isPending) &&
                  "pointer-events-none opacity-40",
              )}
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Previous
            </Link>
            <span className="px-1 text-xs font-medium tabular-nums text-[#78847a]">
              Page {page}
            </span>
            <Link
              href={paymentsHref({ page: page + 1, status, method, q })}
              aria-disabled={!pageData?.next || isPending}
              tabIndex={!pageData?.next || isPending ? -1 : undefined}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#dfe4dc] bg-white px-3 text-xs font-semibold text-[#46544a] transition hover:bg-[#f5f7f3]",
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
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        />
      )}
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
    <article className="flex items-start justify-between gap-4 rounded-md border border-[#e7e9e2] bg-white p-5 shadow-[0_8px_24px_rgba(34,48,37,0.035)]">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#78847a]">{label}</p>
        <p className="mt-2 truncate text-xl font-semibold tabular-nums tracking-tight text-[#29382f]">
          {value}
        </p>
        <p className="mt-1 text-xs leading-5 text-[#879087]">{detail}</p>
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
    <div className="flex w-[100px] shrink-0 flex-col gap-1">
      <span className="px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#849087]">
        {label}
      </span>
      <Select
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue !== null) onChange(nextValue);
        }}
      >
        <SelectTrigger
          aria-label={`Filter by ${label.toLowerCase()}`}
          className="h-10 w-full min-w-0 gap-1 rounded-xl border-[#e2e6df] bg-[#fcfcfa] px-2 text-xs text-[#46544a] data-[size=default]:h-10"
        >
          <SelectValue>
            {options.find((option) => option.value === value)?.label ?? value}
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          align="end"
          className="rounded-xl border border-[#e2e6df] bg-white shadow-lg"
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="cursor-pointer rounded-lg px-3 py-2 text-sm text-[#46544a] focus:bg-[#f0f3ed] focus:text-[#405d47]"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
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
