"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Landmark,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { PaymentMethod, PaymentStatus } from "@/types/payment.types";
import type { TransactionMethodFilter, TransactionStatusFilter } from "@/types/transaction.types";

const statusOptions: PaymentStatus[] = ["completed", "pending", "failed"];
const methodOptions: PaymentMethod[] = ["card", "mpesa"];

const statusMeta: Record<PaymentStatus, { label: string; icon: LucideIcon; activeClass: string }> = {
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    activeClass:
      "data-[active=true]:border-[color:color-mix(in_srgb,var(--kifaru-nature)_36%,transparent)] data-[active=true]:bg-[color:color-mix(in_srgb,var(--kifaru-nature)_12%,white)] data-[active=true]:text-[var(--kifaru-nature)]",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    activeClass:
      "data-[active=true]:border-[var(--kifaru-accent)]/40 data-[active=true]:bg-[var(--kifaru-chip)] data-[active=true]:text-[var(--kifaru-primary)]",
  },
  failed: {
    label: "Failed",
    icon: AlertCircle,
    activeClass:
      "data-[active=true]:border-[color:color-mix(in_srgb,var(--kifaru-danger)_38%,transparent)] data-[active=true]:bg-[color:color-mix(in_srgb,var(--kifaru-danger)_10%,white)] data-[active=true]:text-[var(--kifaru-danger)]",
  },
};

const methodMeta: Record<PaymentMethod, { label: string; icon: LucideIcon }> = {
  card: { label: "Card", icon: CreditCard },
  mpesa: { label: "M-Pesa", icon: Landmark },
};

interface TransactionFiltersProps {
  searchTerm: string;
  debouncedSearchTerm: string;
  statusFilter: TransactionStatusFilter;
  methodFilter: TransactionMethodFilter;
  totalCount: number;
  filteredCount: number;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TransactionStatusFilter) => void;
  onMethodChange: (value: TransactionMethodFilter) => void;
  onClearFilters: () => void;
}

export default function TransactionFilters({
  searchTerm,
  debouncedSearchTerm,
  statusFilter,
  methodFilter,
  totalCount,
  filteredCount,
  onSearchChange,
  onStatusChange,
  onMethodChange,
  onClearFilters,
}: TransactionFiltersProps) {
  const hasActiveFilters =
    debouncedSearchTerm !== "" ||
    statusFilter !== "all" ||
    methodFilter !== "all";

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-black/10 bg-white p-4 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[minmax(320px,1fr)_auto] xl:grid-cols-[minmax(360px,1fr)_auto_auto]">
          <label className="block min-w-0">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]">
              Search transactions
            </span>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kifaru-body)]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="ID, booking, guest, reference, receipt"
                className="h-12 w-full rounded-lg border border-black/10 bg-[var(--kifaru-surface)] pl-10 pr-11 text-sm font-medium text-[var(--kifaru-primary)] outline-none transition placeholder:font-normal placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-2 focus:ring-[var(--kifaru-accent)]/25"
              />
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-[var(--kifaru-body)] transition hover:bg-white hover:text-[var(--kifaru-primary)]"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </label>

          <FilterGroup label="Status">
            <FilterButton
              active={statusFilter === "all"}
              label="All"
              onClick={() => onStatusChange("all")}
            />
            {statusOptions.map((status) => {
              const meta = statusMeta[status];
              return (
                <FilterButton
                  key={status}
                  active={statusFilter === status}
                  icon={meta.icon}
                  label={meta.label}
                  onClick={() => onStatusChange(status)}
                  className={meta.activeClass}
                />
              );
            })}
          </FilterGroup>

          {/* <FilterGroup label="Payment type">
            <FilterButton
              active={methodFilter === "all"}
              label="All"
              onClick={() => onMethodChange("all")}
            />
            {methodOptions.map((method) => {
              const meta = methodMeta[method];
              return (
                <FilterButton
                  key={method}
                  active={methodFilter === method}
                  icon={meta.icon}
                  label={meta.label}
                  onClick={() => onMethodChange(method)}
                  className="data-[active=true]:border-[var(--kifaru-accent)]/40 data-[active=true]:bg-[var(--kifaru-chip)] data-[active=true]:text-[var(--kifaru-primary)]"
                />
              );
            })}
          </FilterGroup> */}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--kifaru-primary)]">
          <SlidersHorizontal className="h-4 w-4 text-[var(--kifaru-body)]" />
          {filteredCount} of {totalCount} transactions
        </span>
        {hasActiveFilters ? (
          <>
            <div className="mx-1 h-4 w-px bg-black/10" />
            {debouncedSearchTerm ? (
              <FilterChip label={`Search: "${debouncedSearchTerm}"`} onRemove={() => onSearchChange("")} />
            ) : null}
            {statusFilter !== "all" ? (
              <FilterChip label={`Status: ${statusMeta[statusFilter].label}`} onRemove={() => onStatusChange("all")} />
            ) : null}
            {methodFilter !== "all" ? (
              <FilterChip
                label={`Payment type: ${methodMeta[methodFilter].label}`}
                onRemove={() => onMethodChange("all")}
              />
            ) : null}
            <button
              type="button"
              onClick={onClearFilters}
              className="ml-1 text-sm font-semibold text-[var(--kifaru-nature)] hover:text-[var(--kifaru-primary)]"
            >
              Clear all
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]">
        {label}
      </legend>
      <div className="flex min-h-12 flex-wrap items-center gap-1 rounded-lg border border-black/10 bg-[var(--kifaru-surface)] p-1">
        {children}
      </div>
    </fieldset>
  );
}

function FilterButton({
  active,
  className = "",
  icon: Icon,
  label,
  onClick,
}: {
  active: boolean;
  className?: string;
  icon?: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-active={active}
      onClick={onClick}
      className={`inline-flex h-10 items-center gap-1.5 rounded-md border border-transparent px-3 text-sm font-semibold text-[var(--kifaru-body)] transition hover:bg-white hover:text-[var(--kifaru-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--kifaru-accent)]/25 data-[active=true]:border-black/10 data-[active=true]:bg-white data-[active=true]:text-[var(--kifaru-primary)] data-[active=true]:shadow-sm ${className}`}
    >
      {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
      {label}
    </button>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kifaru-chip)] bg-[var(--kifaru-surface)] px-3 py-1 text-xs font-medium text-[var(--kifaru-primary)]">
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="text-[var(--kifaru-body)] transition hover:text-[var(--kifaru-primary)]"
        aria-label={`Remove ${label}`}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}
