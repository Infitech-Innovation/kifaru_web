"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
    Archive,
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Download,
    Eye,
    MoreHorizontal,
    Trash2,
    X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import StatusBadge from "@/features/admin/transaction/StatusBadge";
import type { AdminTransaction } from "@/types/transaction.types";

type SortKey =
    | "transaction"
    | "booking"
    | "guest"
    | "payment"
    | "amount"
    | "status"
    | "created"
    | "completed";
type SortDirection = "asc" | "desc";

const PAGE_SIZES = [10, 25, 50];

const columns: Array<{
    key: SortKey | "actions";
    label: string;
    align?: "left" | "right" | "center";
    sortable?: boolean;
    className?: string;
}> = [
        { key: "transaction", label: "Transaction", sortable: true, className: "min-w-[250px]" },
        { key: "booking", label: "Booking", sortable: true, className: "min-w-[210px]" },
        { key: "guest", label: "Guest", sortable: true, className: "min-w-[180px]" },
        { key: "payment", label: "Payment Type", sortable: true, className: "min-w-[170px]" },
        { key: "amount", label: "Amount", align: "right", sortable: true, className: "min-w-[140px]" },
        { key: "status", label: "Status", align: "center", sortable: true, className: "min-w-[130px]" },
        { key: "created", label: "Created", sortable: true, className: "min-w-[140px]" },
        { key: "completed", label: "Completed", sortable: true, className: "min-w-[150px]" },
        { key: "actions", label: "", align: "right", className: "min-w-[72px]" },
    ];

interface TransactionTableProps {
    transactions: AdminTransaction[];
    onRowClick: (transaction: AdminTransaction) => void;
    isLoading: boolean;
    emptyState: React.ReactNode;
}

function formatMoney(transaction: AdminTransaction) {
    const amount = Number(transaction.amount);
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: transaction.currency || "KES",
        maximumFractionDigits: 0,
    }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(value: string | null) {
    if (!value) return "Not completed";
    return new Intl.DateTimeFormat("en-KE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
}

function paymentMethodLabel(transaction: AdminTransaction) {
    if (transaction.payment_method === "mpesa") {
        return {
            label: "M-Pesa",
            detail: transaction.mpesa_receipt_number ?? transaction.mpesa_phone_number ?? "Mobile money",
        };
    }

    return {
        label: transaction.card_type ?? "Card",
        detail: transaction.card_number_last4 ? `Ending ${transaction.card_number_last4}` : "Card payment",
    };
}

function getSortValue(transaction: AdminTransaction, key: SortKey) {
    switch (key) {
        case "transaction":
            return transaction.transaction_id;
        case "booking":
            return `${transaction.booking_reference} ${transaction.property_name}`;
        case "guest":
            return transaction.guest_name;
        case "payment":
            return transaction.payment_method;
        case "amount":
            return Number(transaction.amount);
        case "status":
            return transaction.payment_status;
        case "created":
            return new Date(transaction.created_at).getTime();
        case "completed":
            return transaction.completed_at ? new Date(transaction.completed_at).getTime() : 0;
    }
}

function compareValues(a: string | number, b: string | number) {
    if (typeof a === "number" && typeof b === "number") return a - b;
    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

export default function TransactionTable({
    transactions,
    onRowClick,
    isLoading,
    emptyState,
}: TransactionTableProps) {
    const [sortKey, setSortKey] = useState<SortKey>("created");
    const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
    const lastSelectedIndex = useRef<number | null>(null);

    const sortedTransactions = useMemo(() => {
        return [...transactions].sort((a, b) => {
            const result = compareValues(getSortValue(a, sortKey), getSortValue(b, sortKey));
            return sortDirection === "asc" ? result : -result;
        });
    }, [transactions, sortDirection, sortKey]);

    const totalRows = sortedTransactions.length;
    const pageCount = Math.max(1, Math.ceil(totalRows / pageSize));
    const safePageIndex = Math.min(pageIndex, pageCount - 1);
    const pageStart = safePageIndex * pageSize;
    const pageEnd = Math.min(pageStart + pageSize, totalRows);
    const visibleTransactions = sortedTransactions.slice(pageStart, pageEnd);
    const visibleIds = visibleTransactions.map((transaction) => transaction.transaction_id);
    const selectedVisibleCount = visibleIds.filter((id) => selectedIds.has(id)).length;
    const isAllPageSelected = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
    const isSomePageSelected = selectedVisibleCount > 0 && !isAllPageSelected;
    const allMatchingSelected = totalRows > 0 && sortedTransactions.every((transaction) => selectedIds.has(transaction.transaction_id));
    const selectedMatchingCount = sortedTransactions.filter((transaction) =>
        selectedIds.has(transaction.transaction_id),
    ).length;

    const handleSort = (key: SortKey) => {
        setPageIndex(0);
        if (sortKey === key) {
            setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
            return;
        }

        setSortKey(key);
        setSortDirection(key === "created" || key === "amount" ? "desc" : "asc");
    };

    const togglePageSelection = (checked: boolean) => {
        setSelectedIds((current) => {
            const next = new Set(current);
            for (const id of visibleIds) {
                if (checked) next.add(id);
                else next.delete(id);
            }
            return next;
        });
    };

    const toggleRowSelection = (transactionId: string, rowIndex: number, shiftKey: boolean, checked: boolean) => {
        setSelectedIds((current) => {
            const next = new Set(current);
            if (shiftKey && lastSelectedIndex.current !== null) {
                const start = Math.min(lastSelectedIndex.current, rowIndex);
                const end = Math.max(lastSelectedIndex.current, rowIndex);
                for (let index = start; index <= end; index++) {
                    next.add(visibleTransactions[index].transaction_id);
                }
            } else if (checked) {
                next.add(transactionId);
            } else {
                next.delete(transactionId);
            }
            return next;
        });
        lastSelectedIndex.current = rowIndex;
    };

    const selectAllMatching = () => {
        setSelectedIds((current) => {
            const next = new Set(current);
            for (const transaction of sortedTransactions) next.add(transaction.transaction_id);
            return next;
        });
    };

    const clearSelection = () => {
        setSelectedIds(new Set());
        lastSelectedIndex.current = null;
    };

    return (
        <section className="space-y-3">

            {selectedMatchingCount > 0 && (

                <div className="flex flex-col gap-3 rounded-lg border border-black/10 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={clearSelection}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--kifaru-body)] transition hover:bg-[var(--kifaru-surface)]"
                            aria-label="Clear selected transactions"
                        >
                            <X className="h-4 w-4" />
                        </button>
                        <span className="text-sm font-semibold text-[var(--kifaru-primary)]">
                            {selectedMatchingCount} selected
                        </span>
                        {!allMatchingSelected && selectedVisibleCount === visibleIds.length && totalRows > visibleIds.length ? (
                            <button
                                type="button"
                                onClick={selectAllMatching}
                                className="text-sm font-medium text-[var(--kifaru-nature)] underline underline-offset-2 hover:text-[var(--kifaru-primary)]"
                            >
                                Select all {totalRows} matching transactions
                            </button>
                        ) : null}
                        {allMatchingSelected && totalRows > visibleIds.length ? (
                            <span className="text-sm text-[var(--kifaru-body)]">
                                All {totalRows} matching transactions selected
                            </span>
                        ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2 sm:justify-end">
                        <BulkActionButton icon={Download} label="Export" />
                        <BulkActionButton icon={Archive} label="Archive" />
                    </div>
                </div>
            )}

            <div className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
                <div className="max-h-[620px] overflow-auto">
                    <table className="w-full min-w-[1180px] border-collapse">
                        <thead className="sticky top-0 z-20 bg-[var(--kifaru-surface)]">
                            <tr className="border-b border-black/10">
                                <th className="sticky left-0 z-30 w-12 bg-[var(--kifaru-surface)] px-4 py-3">
                                    <TriStateCheckbox
                                        checked={isAllPageSelected}
                                        indeterminate={isSomePageSelected}
                                        onChange={togglePageSelection}
                                        ariaLabel="Select visible transactions"
                                    />
                                </th>
                                {columns.map((column) => (
                                    <th
                                        key={column.key}
                                        className={[
                                            "px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]",
                                            column.align === "right" ? "text-right" : column.align === "center" ? "text-center" : "text-left",
                                            column.key === "transaction" ? "sticky left-12 z-30 bg-[var(--kifaru-surface)]" : "",
                                            column.className ?? "",
                                        ].join(" ")}
                                    >
                                        {column.sortable ? (
                                            <button
                                                type="button"
                                                onClick={() => handleSort(column.key as SortKey)}
                                                className={[
                                                    "inline-flex items-center gap-1 transition hover:text-[var(--kifaru-primary)]",
                                                    column.align === "right" ? "justify-end" : column.align === "center" ? "justify-center" : "",
                                                ].join(" ")}
                                            >
                                                {column.label}
                                                <SortIcon active={sortKey === column.key} direction={sortDirection} />
                                            </button>
                                        ) : (
                                            column.label
                                        )}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                Array.from({ length: 8 }).map((_, rowIndex) => (
                                    <tr key={`skeleton-${rowIndex}`} className="h-16 border-b border-black/5">
                                        {Array.from({ length: columns.length + 1 }).map((__, cellIndex) => (
                                            <td
                                                key={`skeleton-${rowIndex}-${cellIndex}`}
                                                className={[
                                                    "px-4 py-4",
                                                    cellIndex === 0 ? "sticky left-0 bg-white" : "",
                                                    cellIndex === 1 ? "sticky left-12 bg-white" : "",
                                                ].join(" ")}
                                            >
                                                <div className="h-4 max-w-32 animate-pulse rounded bg-[var(--kifaru-surface)]" />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : visibleTransactions.length ? (
                                visibleTransactions.map((transaction, rowIndex) => {
                                    const method = paymentMethodLabel(transaction);
                                    const selected = selectedIds.has(transaction.transaction_id);

                                    return (
                                        <tr
                                            key={transaction.transaction_id}
                                            onClick={() => onRowClick(transaction)}
                                            className={[
                                                "group h-16 cursor-pointer border-b border-black/5 transition-colors",
                                                selected ? "bg-[var(--kifaru-chip)]/25" : "hover:bg-[var(--kifaru-surface)]/70",
                                            ].join(" ")}
                                        >
                                            <td
                                                className={[
                                                    "sticky left-0 z-10 px-4 py-3",
                                                    selected ? "bg-[#f6edda]" : "bg-white group-hover:bg-[var(--kifaru-surface)]",
                                                ].join(" ")}
                                                onClick={(event) => event.stopPropagation()}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selected}
                                                    onChange={(event) =>
                                                        toggleRowSelection(
                                                            transaction.transaction_id,
                                                            rowIndex,
                                                            (event.nativeEvent as MouseEvent).shiftKey,
                                                            event.target.checked,
                                                        )
                                                    }
                                                    className="h-4 w-4 rounded border-black/20 text-[var(--kifaru-nature)] focus:ring-[var(--kifaru-accent)]"
                                                    aria-label={`Select transaction ${transaction.transaction_id}`}
                                                />
                                            </td>
                                            <td
                                                className={[
                                                    "sticky left-12 z-10 px-4 py-3",
                                                    selected ? "bg-[#f6edda]" : "bg-white group-hover:bg-[var(--kifaru-surface)]",
                                                ].join(" ")}
                                            >
                                                <button type="button" className="block text-left" onClick={() => onRowClick(transaction)}>
                                                    <span className="block font-semibold text-[var(--kifaru-primary)]">
                                                        {transaction.transaction_id}
                                                    </span>
                                                    <span className="block text-xs text-[var(--kifaru-body)]">
                                                        {transaction.paystack_reference}
                                                    </span>
                                                </button>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="block font-medium text-[var(--kifaru-primary)]">{transaction.booking_reference}</span>
                                                <span className="block text-xs text-[var(--kifaru-body)]">{transaction.property_name}</span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-[var(--kifaru-body)]">{transaction.guest_name}</td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex rounded-full bg-[var(--kifaru-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--kifaru-nature)]">
                                                    {method.label}
                                                </span>
                                                <p className="mt-1 text-xs text-[var(--kifaru-body)]">{method.detail}</p>
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold tabular-nums text-[var(--kifaru-primary)]">
                                                {formatMoney(transaction)}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <StatusBadge status={transaction.payment_status} />
                                            </td>
                                            <td className="px-4 py-3 text-sm text-[var(--kifaru-body)]">{formatDate(transaction.created_at)}</td>
                                            <td className="px-4 py-3 text-sm text-[var(--kifaru-body)]">{formatDate(transaction.completed_at)}</td>
                                            <td className="px-4 py-3 text-right" onClick={(event) => event.stopPropagation()}>
                                                <RowActions transaction={transaction} onView={onRowClick} />
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={columns.length + 1} className="px-4 py-12 text-center">
                                        {emptyState}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <TablePagination
                pageIndex={safePageIndex}
                pageCount={pageCount}
                pageSize={pageSize}
                pageStart={pageStart}
                pageEnd={pageEnd}
                totalRows={totalRows}
                onPageChange={setPageIndex}
                onPageSizeChange={(nextPageSize) => {
                    setPageSize(nextPageSize);
                    setPageIndex(0);
                }}
            />
        </section>
    );
}

function SortIcon({ active, direction }: { active: boolean; direction: SortDirection }) {
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 text-[var(--kifaru-body)]/60" />;
    return direction === "asc" ? (
        <ArrowUp className="h-3.5 w-3.5 text-[var(--kifaru-primary)]" />
    ) : (
        <ArrowDown className="h-3.5 w-3.5 text-[var(--kifaru-primary)]" />
    );
}

function TriStateCheckbox({
    checked,
    indeterminate,
    onChange,
    ariaLabel,
}: {
    checked: boolean;
    indeterminate: boolean;
    onChange: (checked: boolean) => void;
    ariaLabel: string;
}) {
    const ref = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (ref.current) ref.current.indeterminate = indeterminate;
    }, [indeterminate]);

    return (
        <input
            ref={ref}
            type="checkbox"
            checked={checked}
            onChange={(event) => onChange(event.target.checked)}
            className="h-4 w-4 rounded border-black/20 text-[var(--kifaru-nature)] focus:ring-[var(--kifaru-accent)]"
            aria-label={ariaLabel}
        />
    );
}

function BulkActionButton({
    icon: Icon,
    label,
    danger,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    danger?: boolean;
}) {
    return (
        <button
            type="button"
            className={[
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition",
                danger
                    ? "bg-[var(--kifaru-danger)] text-white hover:bg-[var(--kifaru-danger)]/90"
                    : "border border-black/10 bg-white text-[var(--kifaru-primary)] hover:bg-[var(--kifaru-surface)]",
            ].join(" ")}
        >
            <Icon className="h-4 w-4" />
            {label}
        </button>
    );
}

function RowActions({
    transaction,
    onView,
}: {
    transaction: AdminTransaction;
    onView: (transaction: AdminTransaction) => void;
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
          className="h-8 w-8 text-[var(--kifaru-body)] opacity-100 transition group-hover:text-[var(--kifaru-primary)] md:opacity-0 md:group-hover:opacity-100"
                    aria-label={`Open actions for ${transaction.transaction_id}`}
                >
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onSelect={() => onView(transaction)}>
                    <Eye className="mr-2 h-4 w-4" />
                    View details
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Download className="mr-2 h-4 w-4" />
                    Export receipt
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Archive className="mr-2 h-4 w-4" />
                    Archive
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-[var(--kifaru-danger)] focus:bg-[color:color-mix(in_srgb,var(--kifaru-danger)_10%,white)] focus:text-[var(--kifaru-danger)]">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function TablePagination({
    pageIndex,
    pageCount,
    pageSize,
    pageStart,
    pageEnd,
    totalRows,
    onPageChange,
    onPageSizeChange,
}: {
    pageIndex: number;
    pageCount: number;
    pageSize: number;
    pageStart: number;
    pageEnd: number;
    totalRows: number;
    onPageChange: (pageIndex: number) => void;
    onPageSizeChange: (pageSize: number) => void;
}) {
    const pageNumbers = getVisiblePages(pageIndex, pageCount);

    return (
        <div className="flex flex-col gap-3 rounded-lg border border-black/10 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--kifaru-body)]">
                <span>
                    {totalRows === 0 ? 0 : pageStart + 1}-{pageEnd} of {totalRows} transactions
                </span>
                <label className="inline-flex items-center gap-2">
                    Rows per page
                    <select
                        value={pageSize}
                        onChange={(event) => onPageSizeChange(Number(event.target.value))}
                        className="rounded-md border border-black/10 bg-[var(--kifaru-surface)] px-2 py-1 text-[var(--kifaru-primary)] outline-none focus:ring-2 focus:ring-[var(--kifaru-accent)]"
                    >
                        {PAGE_SIZES.map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            <div className="flex items-center gap-1">
                <PaginationButton label="First page" disabled={pageIndex === 0} onClick={() => onPageChange(0)}>
                    <ChevronsLeft className="h-4 w-4" />
                </PaginationButton>
                <PaginationButton
                    label="Previous page"
                    disabled={pageIndex === 0}
                    onClick={() => onPageChange(pageIndex - 1)}
                >
                    <ChevronLeft className="h-4 w-4" />
                </PaginationButton>
                {pageNumbers.map((page, index) =>
                    page === "ellipsis" ? (
                        <span key={`ellipsis-${index}`} className="px-2 text-sm text-[var(--kifaru-body)]">
                            ...
                        </span>
                    ) : (
                        <button
                            key={page}
                            type="button"
                            onClick={() => onPageChange(page)}
                            className={[
                                "h-8 min-w-8 rounded-md px-2 text-sm font-medium transition",
                                pageIndex === page
                                    ? "bg-[var(--kifaru-primary)] text-white"
                                    : "border border-black/10 bg-white text-[var(--kifaru-primary)] hover:bg-[var(--kifaru-surface)]",
                            ].join(" ")}
                            aria-current={pageIndex === page ? "page" : undefined}
                        >
                            {page + 1}
                        </button>
                    ),
                )}
                <PaginationButton
                    label="Next page"
                    disabled={pageIndex >= pageCount - 1}
                    onClick={() => onPageChange(pageIndex + 1)}
                >
                    <ChevronRight className="h-4 w-4" />
                </PaginationButton>
                <PaginationButton
                    label="Last page"
                    disabled={pageIndex >= pageCount - 1}
                    onClick={() => onPageChange(pageCount - 1)}
                >
                    <ChevronsRight className="h-4 w-4" />
                </PaginationButton>
            </div>
        </div>
    );
}

function PaginationButton({
    children,
    disabled,
    label,
    onClick,
}: {
    children: React.ReactNode;
    disabled: boolean;
    label: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-black/10 bg-white text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-surface)] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={disabled}
            onClick={onClick}
            aria-label={label}
        >
            {children}
        </button>
    );
}

function getVisiblePages(pageIndex: number, pageCount: number) {
    if (pageCount <= 5) {
        return Array.from({ length: pageCount }, (_, index) => index);
    }

    if (pageIndex <= 2) return [0, 1, 2, "ellipsis" as const, pageCount - 1];
    if (pageIndex >= pageCount - 3) return [0, "ellipsis" as const, pageCount - 3, pageCount - 2, pageCount - 1];
    return [0, "ellipsis" as const, pageIndex, "ellipsis" as const, pageCount - 1];
}
