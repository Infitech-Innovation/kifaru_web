"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Inbox, RefreshCw, SearchX } from "lucide-react";

import { ADMIN_TRANSACTIONS } from "@/data/admin-transactions";
import TransactionDrawer from "@/features/admin/transaction/TransactionDrawer";
import TransactionFilters from "@/features/admin/transaction/TransactionFilter";
import TransactionStatsCards from "@/features/admin/transaction/TransationStats";
import TransactionTable from "@/features/admin/transaction/TransactionTable";
import type { PaymentMethod, PaymentStatus } from "@/types/payment";
import type {
  AdminTransaction,
  TransactionMethodFilter,
  TransactionStatusFilter,
} from "@/types/transaction";

const DEBOUNCE_MS = 300;

export default function PaymentPage() {
  const [transactions] = useState<AdminTransaction[]>(ADMIN_TRANSACTIONS);
  const [isLoading, setIsLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<TransactionStatusFilter>("all");
  const [methodFilter, setMethodFilter] = useState<TransactionMethodFilter>("all");

  const [drawerTransaction, setDrawerTransaction] = useState<AdminTransaction | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchTerm(searchTerm), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const stats = useMemo(() => {
    const countStatus = (status: PaymentStatus) =>
      transactions.filter((transaction) => transaction.payment_status === status).length;
    const countMethod = (method: PaymentMethod) =>
      transactions.filter((transaction) => transaction.payment_method === method).length;

    return {
      total: transactions.length,
      completed: countStatus("completed"),
      pending: countStatus("pending"),
      failed: countStatus("failed"),
      card: countMethod("card"),
      mpesa: countMethod("mpesa"),
    };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const normalizedSearch = debouncedSearchTerm.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const searchable = [
        transaction.transaction_id,
        transaction.booking_reference,
        transaction.guest_name,
        transaction.property_name,
        transaction.paystack_reference,
        transaction.mpesa_receipt_number,
        transaction.mpesa_phone_number,
        transaction.card_number_last4,
        transaction.card_type,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !normalizedSearch || searchable.includes(normalizedSearch);
      const matchesStatus =
        statusFilter === "all" || transaction.payment_status === statusFilter;
      const matchesMethod =
        methodFilter === "all" || transaction.payment_method === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [transactions, debouncedSearchTerm, statusFilter, methodFilter]);

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setDebouncedSearchTerm("");
    setStatusFilter("all");
    setMethodFilter("all");
  }, []);

  const handleRowClick = useCallback((transaction: AdminTransaction) => {
    setDrawerTransaction(transaction);
    setDrawerOpen(true);
  }, []);

  const handleRefresh = useCallback(() => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 250);
  }, []);

  const emptyState = useMemo(() => {
    if (isLoading) return null;

    if (transactions.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--kifaru-surface)]">
            <Inbox className="h-6 w-6 text-[var(--kifaru-body)]" />
          </div>
          <h3 className="text-base font-semibold text-[var(--kifaru-primary)]">No transactions yet</h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--kifaru-body)]">
            Completed, pending, and failed payments will appear here.
          </p>
        </div>
      );
    }

    if (debouncedSearchTerm) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--kifaru-surface)]">
            <SearchX className="h-6 w-6 text-[var(--kifaru-body)]" />
          </div>
          <h3 className="text-base font-semibold text-[var(--kifaru-primary)]">
            No transactions match &ldquo;{debouncedSearchTerm}&rdquo;
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--kifaru-body)]">
            Try a different transaction ID, booking reference, guest, or payment reference.
          </p>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--kifaru-surface)]">
          <Inbox className="h-6 w-6 text-[var(--kifaru-body)]" />
        </div>
        <h3 className="text-base font-semibold text-[var(--kifaru-primary)]">No transactions match these filters</h3>
        <button
          type="button"
          onClick={handleClearFilters}
          className="mt-2 text-sm font-medium text-[var(--kifaru-nature)] hover:text-[var(--kifaru-primary)]"
        >
          Clear filters
        </button>
      </div>
    );
  }, [isLoading, transactions.length, debouncedSearchTerm, handleClearFilters]);

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-extrabold text-[var(--kifaru-primary)]">
              Transaction
            </h1>
            <p className="mt-1 text-[var(--kifaru-body)]">
              Track card and M-Pesa payments across bookings.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-2.5 text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-background)]"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--kifaru-primary)] px-4 py-2.5 text-white transition hover:bg-[var(--kifaru-nature)]"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>
        </div>

        <TransactionStatsCards stats={stats} />
        <TransactionFilters
          searchTerm={searchTerm}
          debouncedSearchTerm={debouncedSearchTerm}
          statusFilter={statusFilter}
          methodFilter={methodFilter}
          totalCount={transactions.length}
          filteredCount={filteredTransactions.length}
          onSearchChange={setSearchTerm}
          onStatusChange={setStatusFilter}
          onMethodChange={setMethodFilter}
          onClearFilters={handleClearFilters}
        />
        <TransactionTable
          transactions={filteredTransactions}
          onRowClick={handleRowClick}
          isLoading={isLoading}
          emptyState={emptyState}
        />
      </div>

      <TransactionDrawer
        transaction={drawerTransaction}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </div>
  );
}
