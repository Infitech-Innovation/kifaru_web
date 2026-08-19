"use client";

import * as React from "react";
import {
  type ColumnDef,
  type Row,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
  type PaginationState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns3,
  MoreHorizontal,
  RotateCcw,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { Density } from "@/types/transaction";

export type BulkAction = {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  variant?: "neutral" | "danger";
  onSelect: (selectedIds: string[]) => void;
};

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  getRowId: (row: TData) => string;
  pageSize?: number;
  minWidth?: string;
  density: Density;
  onDensityChange: (d: Density) => void;
  columnVisibility: VisibilityState;
  onColumnVisibilityChange: (v: VisibilityState) => void;
  sorting: SortingState;
  onSortingChange: (s: SortingState) => void;
  bulkActions?: BulkAction[];
  rowActions?: (row: TData) => BulkAction[];
  onDelete?: (ids: string[]) => void;
  onUndo?: () => void;
  undoInfo?: { count: number; visible: boolean } | null;
  onRowClick?: (row: TData) => void;
  isLoading?: boolean;
  totalRows: number;
  emptyState?: React.ReactNode;
  entityName?: string;
}

const UNDO_DURATION = 10;

export function DataTable<TData, TValue>({
  columns,
  data,
  getRowId,
  pageSize = 10,
  minWidth = "min-w-[800px]",
  columnVisibility,
  onColumnVisibilityChange,
  sorting,
  onSortingChange,
  bulkActions = [],
  rowActions,
  onDelete,
  onUndo,
  undoInfo,
  onRowClick,
  isLoading = false,
  totalRows,
  emptyState,
  entityName = "transaction",
}: DataTableProps<TData, TValue>) {
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });
  const lastSelectedIndex = React.useRef<number | null>(null);
  const tableRef = React.useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable<TData>({
    data,
    columns,
    state: {
      rowSelection,
      columnVisibility,
      sorting,
      pagination,
    },
    getRowId,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: (updater) => {
      if (typeof updater === "function") {
        onColumnVisibilityChange(updater(columnVisibility));
      } else {
        onColumnVisibilityChange(updater);
      }
    },
    onSortingChange: (updater) => {
      if (typeof updater === "function") {
        onSortingChange(updater(sorting));
      } else {
        onSortingChange(updater);
      }
    },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const rows = table.getRowModel().rows;
  const selectedIds = React.useMemo(
    () => Object.keys(rowSelection).filter((id) => rowSelection[id]),
    [rowSelection],
  );
  const selectedCount = selectedIds.length;

  const pageRowIds = React.useMemo(() => rows.map((r) => r.id), [rows]);
  const pageSelectedCount = pageRowIds.filter((id) => rowSelection[id]).length;
  const isAllPageSelected =
    pageRowIds.length > 0 && pageSelectedCount === pageRowIds.length;
  const isSomePageSelected = pageSelectedCount > 0 && !isAllPageSelected;

  const allFilteredRowIds = React.useMemo(
    () => table.getSortedRowModel().rows.map((r) => r.id),
    [table],
  );

  const togglePageSelection = React.useCallback(
    (checked: boolean) => {
      setRowSelection((prev) => {
        const next = { ...prev };
        for (const id of pageRowIds) {
          if (checked) next[id] = true;
          else delete next[id];
        }
        return next;
      });
    },
    [pageRowIds],
  );

  const selectAllFiltered = React.useCallback(() => {
    setRowSelection((prev) => {
      const next = { ...prev };
      for (const id of allFilteredRowIds) next[id] = true;
      return next;
    });
  }, [allFilteredRowIds]);

  const toggleRow = React.useCallback(
    (row: Row<TData>, checked: boolean, shiftKey: boolean) => {
      setRowSelection((prev) => {
        const next = { ...prev };
        if (shiftKey && lastSelectedIndex.current !== null) {
          const currentIdx = rows.findIndex((r) => r.id === row.id);
          if (currentIdx !== -1) {
            const start = Math.min(lastSelectedIndex.current, currentIdx);
            const end = Math.max(lastSelectedIndex.current, currentIdx);
            for (let i = start; i <= end; i++) next[rows[i].id] = true;
          }
        } else {
          if (checked) next[row.id] = true;
          else delete next[row.id];
        }
        return next;
      });
      lastSelectedIndex.current = rows.findIndex((r) => r.id === row.id);
    },
    [rows],
  );

  const clearSelection = React.useCallback(() => {
    setRowSelection({});
    lastSelectedIndex.current = null;
  }, []);

  const handleBulkAction = React.useCallback(
    (action: BulkAction) => {
      action.onSelect(selectedIds);
      if (action.variant === "danger") clearSelection();
    },
    [selectedIds, clearSelection],
  );

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!tableRef.current) return;
      const activeEl = document.activeElement;
      const isInsideTable =
        tableRef.current.contains(activeEl) || activeEl === document.body;
      if (!isInsideTable) return;

      if (e.key === "Escape") {
        clearSelection();
        return;
      }

      const currentRow = tableRef.current.querySelector<HTMLElement>(
        '[data-row-index][data-focused="true"]',
      );
      let currentIdx = currentRow
        ? parseInt(currentRow.dataset.rowIndex!, 10)
        : -1;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        currentIdx = Math.min(currentIdx + 1, rows.length - 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        currentIdx = Math.max(currentIdx - 1, 0);
      } else {
        return;
      }

      const targetRow = tableRef.current.querySelector<HTMLElement>(
        `[data-row-index="${currentIdx}"]`,
      );
      if (targetRow) {
        targetRow.focus();
        targetRow.dataset.focused = "true";
        if (currentRow && currentRow !== targetRow)
          delete currentRow.dataset.focused;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [rows.length, clearSelection]);

  // Undo countdown
  const undoTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [undoCountdown, setUndoCountdown] = React.useState(0);

  React.useEffect(() => {
    if (undoInfo?.visible) {
      setUndoCountdown(UNDO_DURATION);
      if (undoTimer.current) clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(
        () => setUndoCountdown(0),
        UNDO_DURATION * 1000,
      );
      return () => {
        if (undoTimer.current) clearTimeout(undoTimer.current);
      };
    }
    setUndoCountdown(0);
  }, [undoInfo]);

  const handleUndo = React.useCallback(() => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setUndoCountdown(0);
    onUndo?.();
  }, [onUndo]);

  const rowHeight = "h-14";
  const cellPadding = "px-3 py-3";

  return (
    <div className="space-y-2" ref={tableRef} tabIndex={-1}>
      {/* Undo toast */}
      {undoInfo?.visible && undoCountdown > 0 ? (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-3 rounded-lg border border-[var(--kifaru-primary)] bg-[var(--kifaru-primary)] px-4 py-2.5 text-white shadow-xl">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--kifaru-accent)]">
              <Check className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-medium">
              {undoInfo.count} {undoInfo.count === 1 ? "record" : "records"}{" "}
              {onDelete ? "deleted" : "archived"}
            </span>
            <button
              type="button"
              onClick={handleUndo}
              className="ml-2 inline-flex items-center gap-1 rounded-md bg-white/10 px-3 py-1.5 text-sm font-medium text-[var(--kifaru-chip)] transition hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
            <span className="ml-1 text-xs text-slate-400">
              {undoCountdown}s
            </span>
          </div>
        </div>
      ) : null}

      {/* Bulk action bar */}
      {selectedCount > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--kifaru-chip)] bg-[var(--kifaru-surface)] px-3 py-2 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
          <span className="text-sm font-semibold text-[var(--kifaru-primary)]">
            {selectedCount} {selectedCount === 1 ? entityName : `${entityName}s`} selected
          </span>
          {selectedCount < allFilteredRowIds.length &&
          allFilteredRowIds.length > pageRowIds.length ? (
            <button
              type="button"
              onClick={selectAllFiltered}
              className="text-sm font-medium text-[var(--kifaru-nature)] underline underline-offset-2 hover:text-[var(--kifaru-primary)]"
            >
              Select all {allFilteredRowIds.length} results
            </button>
          ) : null}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {bulkActions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => handleBulkAction(action)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition",
                  action.variant === "danger"
                    ? "bg-[var(--kifaru-danger)] text-white hover:bg-[var(--kifaru-danger)]/90"
                    : "border border-[var(--kifaru-chip)] bg-white text-[var(--kifaru-primary)] hover:bg-[var(--kifaru-surface)]",
                )}
              >
                {action.icon ? <action.icon className="h-4 w-4" /> : null}
                {action.label}
                {action.variant === "danger" ? ` ${selectedCount}` : ""}
              </button>
            ))}
            <button
              type="button"
              onClick={clearSelection}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-[var(--kifaru-body)] transition hover:bg-white"
            >
              <X className="h-4 w-4" />
              Clear
            </button>
          </div>
        </div>
      ) : null}

      {/* Top toolbar */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[var(--kifaru-body)]">
          {totalRows} {totalRows === 1 ? entityName : `${entityName}s`} total
        </p>
        <div className="flex items-center gap-2">
          {/* Column toggle */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Columns3 className="mr-2 h-4 w-4" />
                Columns
                <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value: boolean | "indeterminate") =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {typeof column.columnDef.header === "string"
                      ? column.columnDef.header
                      : column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <Table className={cn(minWidth)}>
            <TableHeader className="sticky top-0 z-10">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="border-black/10 bg-[var(--kifaru-surface)] hover:bg-[var(--kifaru-surface)]"
                >
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const sortDir = header.column.getIsSorted();
                    const isSelectCol = header.column.id === "select";
                    const meta = header.column.columnDef.meta as
                      | { className?: string }
                      | undefined;
                    return (
                      <TableHead
                        key={header.id}
                        style={{
                          width:
                            header.getSize() !== 150
                              ? header.getSize()
                              : undefined,
                        }}
                        className={cn(
                          "text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]",
                          canSort &&
                            "cursor-pointer select-none hover:text-[var(--kifaru-primary)]",
                          meta?.className,
                        )}
                        onClick={
                          canSort
                            ? header.column.getToggleSortingHandler()
                            : undefined
                        }
                      >
                        {header.isPlaceholder ? null : isSelectCol ? (
                          <TriStateCheckbox
                            checked={isAllPageSelected}
                            indeterminate={isSomePageSelected}
                            onChange={(checked) =>
                              togglePageSelection(checked)
                            }
                            ariaLabel="Select all on page"
                          />
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                            {sortDir === "asc" ? (
                              <ChevronDown className="h-3.5 w-3.5 rotate-180" />
                            ) : sortDir === "desc" ? (
                              <ChevronDown className="h-3.5 w-3.5" />
                            ) : null}
                          </span>
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <TableRow key={`skeleton-${i}`} className={rowHeight}>
                    {Array.from({
                      length: table.getVisibleLeafColumns().length,
                    }).map((__, j) => (
                      <TableCell
                        key={`skeleton-cell-${i}-${j}`}
                        className={cellPadding}
                      >
                        <div className="h-4 w-full max-w-[120px] animate-pulse rounded bg-slate-100" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : rows.length ? (
                rows.map((row, idx) => (
                  <TableRow
                    key={row.id}
                    data-row-index={idx}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    tabIndex={0}
                    onClick={() => onRowClick?.(row.original)}
                    className={cn(
                      "border-black/5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--kifaru-accent)] focus-visible:ring-inset cursor-pointer",
                      row.getIsSelected()
                        ? "bg-[var(--kifaru-chip)]/35 hover:bg-[var(--kifaru-chip)]/50"
                        : "hover:bg-[var(--kifaru-surface)]/70",
                    )}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const isSelectCol = cell.column.id === "select";
                      const isActionCol = cell.column.id === "action";
                      const meta = cell.column.columnDef.meta as
                        | { className?: string }
                        | undefined;
                      return (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            cellPadding,
                            "text-[var(--kifaru-primary)]",
                            meta?.className,
                          )}
                          onClick={
                            isSelectCol || isActionCol
                              ? (e) => e.stopPropagation()
                              : undefined
                          }
                        >
                          {isSelectCol ? (
                            <input
                              type="checkbox"
                              checked={row.getIsSelected()}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                toggleRow(
                                  row,
                                  e.target.checked,
                                  (e.nativeEvent as unknown as KeyboardEvent).shiftKey,
                                )
                              }
                              className="h-4 w-4 rounded border-slate-300 text-[var(--kifaru-nature)] focus:ring-[var(--kifaru-accent)]"
                              aria-label={`Select transaction ${row.id}`}
                            />
                          ) : isActionCol && rowActions ? (
                            <RowActionsMenu
                              row={row.original}
                              rowActions={rowActions}
                            />
                          ) : (
                            flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={columns.length}
                    className="h-32 text-center"
                  >
                    {emptyState}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <DataTablePagination table={table} totalRows={totalRows} />
    </div>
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
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 rounded border-slate-300 text-[var(--kifaru-nature)] focus:ring-[var(--kifaru-accent)]"
      aria-label={ariaLabel}
    />
  );
}

function RowActionsMenu<TData>({
  row,
  rowActions,
}: {
  row: TData;
  rowActions: (row: TData) => BulkAction[];
}) {
  const actions = rowActions(row);
  if (actions.length === 0) return null;

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {actions.map((action, i) => (
            <React.Fragment key={action.label}>
              {action.variant === "danger" && i > 0 ? (
                <DropdownMenuSeparator />
              ) : null}
              <DropdownMenuItem
                className={cn(
                  "cursor-pointer",
                  action.variant === "danger" &&
                    "text-red-600 focus:text-red-700 focus:bg-red-50",
                )}
                onSelect={() => action.onSelect([])}
              >
                {action.icon ? (
                  <action.icon className="mr-2 h-4 w-4" />
                ) : null}
                {action.label}
              </DropdownMenuItem>
            </React.Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

interface PaginationProps<TData> {
  table: ReturnType<typeof useReactTable<TData>>;
  totalRows: number;
}

function DataTablePagination<TData>({
  table,
  totalRows,
}: PaginationProps<TData>) {
  const { pageIndex, pageSize } = table.getState().pagination;
  const start = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
  const end = Math.min((pageIndex + 1) * pageSize, totalRows);
  const pageCount = table.getPageCount();

  return (
    <div className="flex flex-col items-center justify-between gap-2 rounded-lg border border-black/10 bg-white px-3 py-2 sm:flex-row">
      <p className="text-sm text-[var(--kifaru-body)]">
        Showing <span className="font-medium text-[var(--kifaru-primary)]">{start}-{end}</span> of{" "}
        <span className="font-medium text-[var(--kifaru-primary)]">{totalRows}</span>
        <span className="mx-2 text-black/20">|</span>
        Page <span className="font-medium text-[var(--kifaru-primary)]">{pageIndex + 1}</span> of{" "}
        <span className="font-medium text-[var(--kifaru-primary)]">{pageCount === 0 ? 1 : pageCount}</span>
      </p>
      <div className="flex items-center gap-1 rounded-md border border-black/10 bg-[var(--kifaru-surface)] p-1">
        <Button
          variant="outline"
          size="icon"
          className="h-7 w-7 border-black/10 bg-white text-[var(--kifaru-primary)] hover:bg-[var(--kifaru-chip)]"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
          aria-label="First page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-7 w-7 border-black/10 bg-white text-[var(--kifaru-primary)] hover:bg-[var(--kifaru-chip)]"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-7 w-7 border-black/10 bg-white text-[var(--kifaru-primary)] hover:bg-[var(--kifaru-chip)]"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-7 w-7 border-black/10 bg-white text-[var(--kifaru-primary)] hover:bg-[var(--kifaru-chip)]"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
          aria-label="Last page"
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
