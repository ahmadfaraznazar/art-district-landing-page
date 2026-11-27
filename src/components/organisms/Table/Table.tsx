/* eslint-disable react-hooks/incompatible-library */
"use client";

import {
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type RowData,
} from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { TableSkeleton } from "@/components/atoms/Skeleton";
import { Pill } from "@/components/atoms/Pill";
import { TitleCase } from "@/components/atoms/TitleCase";
import { cn } from "@/lib/utils";

export interface TableColumnMeta {
  align?: "left" | "center" | "right";
  width?: string | number;
  className?: string;
  sortKey?: string;
  isSelection?: boolean;
}

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: "left" | "center" | "right";
    width?: string | number;
    className?: string;
    sortKey?: string;
    isSelection?: boolean;
  }
}

export type TableCell =
  | { text: string; strong?: boolean; muted?: boolean; mono?: boolean }
  | { pill: string }
  | { titleCase: string }
  | { actions: true }
  /** Fully custom cell content for columns no built-in variant fits. */
  | { node: ReactNode };

export type TableColumn =
  | string
  | {
      label: string;
      align?: "left" | "center" | "right";
      width?: string | number;
      className?: string;
      sortable?: boolean;
      sortKey?: string;
    };

export interface TableRow {
  id: string;
  cells: TableCell[];
  onClick?: () => void;
}

export interface TableProps {
  columns: TableColumn[];
  rows: TableRow[];
  /** Toggle for reordering columns/wrapping config. Minimal in v1. */
  className?: string;
  selectable?: boolean;
  selectedIds?: string[];
  onToggleRow?: (id: string) => void;
  onToggleAll?: () => void;
  tableTitle?: string;
  selectionLabel?: string;
  selectionActions?: ReactNode;
  onExport?: () => void;
  resultCount?: string;
  pagingLabel?: string;
  footer?: ReactNode;
  onView?: (row: TableRow) => void;
  onEdit?: (row: TableRow) => void;
  onDelete?: (row: TableRow) => void;
  onClaim?: (row: TableRow) => void;
  /** Density of row vertical padding. */
  density?: "comfortable" | "compact";
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  emptyAction?: ReactNode;
  style?: CSSProperties;
  /** Optional column sorting state */
  sortKey?: string;
  sortDirection?: "asc" | "desc";
  onSort?: (key: string) => void;
  /** Whether table is loading data */
  loading?: boolean;
  /** Number of skeleton rows to display while loading */
  skeletonRows?: number;
  /** Minimum table width clamp (defaults dynamically based on column count instead of rigid 1080px) */
  minWidth?: string | number;
}

const rowActionButton = (
  title: string,
  variant: "view" | "edit" | "delete",
  path: ReactNode,
) => {
  const variantStyles = {
    view: "text-navy hover:text-navy-deep border-border-warm hover:border-border-subtle bg-white hover:bg-canvas-subtle",
    edit: "text-amber-800 hover:text-amber-900 border-[#EADFC7] hover:border-amber-300 bg-white hover:bg-amber-50/60",
    delete: "text-rose-700 hover:text-rose-800 border-[#F0DCD6] hover:border-rose-300 bg-white hover:bg-rose-50/60",
  };

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      className={cn(
        "grid h-7 w-7 place-items-center shrink-0 rounded-lg border shadow-2xs transition-[transform,background-color,border-color,color] duration-150 active:scale-95 cursor-pointer",
        variantStyles[variant],
      )}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {path}
      </svg>
    </button>
  );
};

function isTextCell(
  cell: TableCell,
): cell is Extract<TableCell, { text: string }> {
  return "text" in cell;
}

interface CellHandlers {
  onView?: (row: TableRow) => void;
  onEdit?: (row: TableRow) => void;
  onDelete?: (row: TableRow) => void;
  onClaim?: (row: TableRow) => void;
}

function renderCell(
  cell: TableCell,
  row: TableRow,
  props: CellHandlers,
): ReactNode {
  if ("pill" in cell && cell.pill) {
    return <Pill status={cell.pill} />;
  }
  if ("titleCase" in cell && cell.titleCase) {
    return <TitleCase text={cell.titleCase} />;
  }
  if ("actions" in cell && cell.actions) {
    return (
      <div className="flex justify-end gap-1.5">
        <span
          onClick={(e) => {
            e.stopPropagation();
            props.onView?.(row);
          }}
        >
          {rowActionButton(
            "View",
            "view",
            <>
              <path d="M1.5 12S5 5.5 12 5.5 22.5 12 22.5 12 19 18.5 12 18.5 1.5 12 1.5 12z" />
              <circle cx="12" cy="12" r="3" />
            </>,
          )}
        </span>
        <span
          onClick={(e) => {
            e.stopPropagation();
            props.onEdit?.(row);
          }}
        >
          {rowActionButton(
            "Edit",
            "edit",
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />,
          )}
        </span>
        <span
          onClick={(e) => {
            e.stopPropagation();
            props.onDelete?.(row);
          }}
        >
          {rowActionButton(
            "Delete",
            "delete",
            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
          )}
        </span>
      </div>
    );
  }
  if (isTextCell(cell)) {
    return (
      <span
        className={cn(
          "text-[13px] leading-normal",
          cell.strong ? "font-semibold text-navy" : "font-normal text-slate-800",
          cell.muted && "text-slate-500",
          cell.mono && "font-mono tabular-nums text-xs",
        )}
      >
        {cell.text}
      </span>
    );
  }
  if ("node" in cell) {
    return cell.node;
  }
  return null;
}

function getColumnLabel(col: TableColumn): string {
  return typeof col === "string" ? col : col.label;
}

function getColumnAlign(col?: TableColumn): "left" | "center" | "right" {
  if (!col) return "left";
  if (typeof col !== "string" && col.align) {
    return col.align;
  }
  const label = typeof col === "string" ? col : col.label;
  if (/^actions?$/i.test(label.trim())) {
    return "right";
  }
  return "left";
}

function getColumnWidth(col?: TableColumn): string | number | undefined {
  if (!col || typeof col === "string") return undefined;
  return col.width;
}

function isColumnSortable(col?: TableColumn): boolean {
  if (!col || typeof col === "string") return false;
  return Boolean(col.sortable);
}

function getColumnSortKey(col?: TableColumn): string {
  if (!col) return "";
  if (typeof col === "string") return col.toLowerCase().replace(/[^a-z0-9]/g, "_");
  return col.sortKey || col.label.toLowerCase().replace(/[^a-z0-9]/g, "_");
}

/**
 * Enterprise Table powered by TanStack Table:
 * - Decouples table state machine, sorting, and cell pipelines via @tanstack/react-table
 * - 100% backward-compatible with all existing HRMS table pages and cell variants
 * - Selectable rows, pill/titleCase/action cells, density controls, responsive clamping, and design token styling
 */
export const Table = ({
  columns,
  rows,
  className,
  style,
  selectable = false,
  selectedIds = [],
  onToggleRow,
  onToggleAll,
  tableTitle,
  selectionLabel,
  selectionActions,
  onExport,
  resultCount,
  pagingLabel,
  footer,
  onView,
  onEdit,
  onDelete,
  onClaim,
  density = "comfortable",
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyAction,
  sortKey,
  sortDirection,
  onSort,
  loading = false,
  skeletonRows = 6,
  minWidth,
}: TableProps) => {
  const hasSelection = selectedIds.length > 0;
  const allChecked =
    selectable && rows.length > 0 && selectedIds.length === rows.length;

  // Responsive min-width: lean tables (<=4 cols) fit 100%; wider tables clamp smoothly for horizontal scroll
  const resolvedMinWidth =
    minWidth ??
    (columns.length <= 4 ? "100%" : columns.length <= 6 ? "768px" : "960px");

  // Track internal sorting for uncontrolled mode
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);

  // Synchronize controlled vs uncontrolled sorting state
  const sortingState: SortingState = useMemo(() => {
    if (sortKey) {
      return [{ id: sortKey, desc: sortDirection === "desc" }];
    }
    return internalSorting;
  }, [sortKey, sortDirection, internalSorting]);

  // Construct TanStack Table column definitions
  const tanstackColumns = useMemo<ColumnDef<TableRow>[]>(() => {
    const defs: ColumnDef<TableRow>[] = [];

    if (selectable) {
      defs.push({
        id: "__select__",
        size: 44,
        enableSorting: false,
        header: () => (
          <input
            type="checkbox"
            checked={allChecked}
            onChange={onToggleAll}
            aria-label="Select all rows"
            className="h-4 w-4 rounded accent-navy cursor-pointer"
          />
        ),
        cell: ({ row }) => {
          const checked = selectedIds.includes(row.original.id);
          return (
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggleRow?.(row.original.id)}
              aria-label="Select row"
              className="h-4 w-4 rounded accent-navy cursor-pointer"
            />
          );
        },
        meta: {
          align: "left",
          isSelection: true,
        },
      });
    }

    columns.forEach((col, colIdx) => {
      const label = getColumnLabel(col);
      const align = getColumnAlign(col);
      const width = getColumnWidth(col);
      const sortable = isColumnSortable(col);
      const colKey = getColumnSortKey(col);

      defs.push({
        id: colKey || `col_${colIdx}`,
        header: label,
        enableSorting: sortable,
        accessorFn: (row: TableRow) => {
          const cell = row.cells[colIdx];
          if (!cell) return "";
          if ("text" in cell) return cell.text;
          if ("pill" in cell) return cell.pill;
          if ("titleCase" in cell) return cell.titleCase;
          return "";
        },
        cell: ({ row }) => {
          const cell = row.original.cells[colIdx];
          if (!cell) return null;
          return renderCell(cell, row.original, {
            onView,
            onEdit,
            onDelete,
            onClaim,
          });
        },
        meta: {
          align,
          width,
          className: typeof col !== "string" ? col.className : undefined,
          sortKey: colKey,
        },
      });
    });

    return defs;
  }, [
    columns,
    selectable,
    allChecked,
    selectedIds,
    onToggleAll,
    onToggleRow,
    onView,
    onEdit,
    onDelete,
    onClaim,
  ]);

  // Initialize TanStack Table instance
  const table = useReactTable({
    data: rows,
    columns: tanstackColumns,
    state: {
      sorting: sortingState,
    },
    onSortingChange: setInternalSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: onSort ? undefined : getSortedRowModel(),
  });

  const visibleColumnCount = table.getVisibleLeafColumns().length;

  return (
    <div
      className={cn(
        "bg-white border border-border-warm rounded-2xl overflow-hidden shadow-xs",
        className,
      )}
      style={style}
    >
      {(tableTitle || resultCount || onExport || hasSelection) && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-warm px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3.5">
            {tableTitle && (
              <div className="font-display text-[16px] sm:text-[17px] font-bold text-navy">
                {tableTitle}
              </div>
            )}
            {resultCount && (
              <span className="text-xs text-slate-500 font-medium">
                {resultCount}
              </span>
            )}
            {hasSelection && selectionLabel && (
              <span className="inline-flex items-center gap-1 rounded-full border border-gold-deep/30 bg-gold-bg/70 px-2.5 py-0.5 text-xs font-semibold text-gold-deep whitespace-nowrap">
                {selectionLabel}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasSelection && selectionActions}
            {onExport && (
              <button
                type="button"
                onClick={onExport}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-2xs hover:bg-canvas-subtle hover:border-border-subtle active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3v12M7 11l5 5 5-5M4 21h16" />
                </svg>
                <span>Export</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="axp-scroll overflow-x-auto">
        {loading ? (
          <div className="p-6">
            <TableSkeleton rows={skeletonRows} />
          </div>
        ) : (
          <table
            className="w-full text-left text-[13px]"
            style={{ minWidth: resolvedMinWidth }}
          >
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-border-warm bg-canvas-subtle select-none"
                >
                  {headerGroup.headers.map((header) => {
                    const meta = header.column.columnDef.meta as
                      | TableColumnMeta
                      | undefined;
                    const isSelection = meta?.isSelection;
                    const align = meta?.align ?? "left";
                    const width = meta?.width;
                    const sortable = header.column.getCanSort();
                    const colKey = meta?.sortKey || header.column.id;

                    const isSorted = sortKey
                      ? sortKey === colKey
                      : Boolean(header.column.getIsSorted());
                    const effectiveSortDir = sortKey
                      ? sortDirection
                      : header.column.getIsSorted() === "desc"
                        ? "desc"
                        : header.column.getIsSorted() === "asc"
                          ? "asc"
                          : undefined;

                    if (isSelection) {
                      return (
                        <th
                          key={header.id}
                          className="w-11 px-4 py-3 text-left border-b border-border-warm"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                        </th>
                      );
                    }

                    return (
                      <th
                        key={header.id}
                        style={{ width }}
                        className={cn(
                          "px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-border-warm whitespace-nowrap",
                          align === "right" && "text-right",
                          align === "center" && "text-center",
                          sortable &&
                            "cursor-pointer hover:text-navy transition-colors",
                          meta?.className,
                        )}
                        onClick={() => {
                          if (sortable) {
                            if (onSort) {
                              onSort(colKey);
                            } else {
                              header.column.toggleSorting();
                            }
                          }
                        }}
                      >
                        <div
                          className={cn(
                            "flex items-center gap-1.5",
                            align === "right"
                              ? "justify-end"
                              : align === "center"
                                ? "justify-center"
                                : "justify-start",
                          )}
                        >
                          <span>
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                          </span>
                          {sortable && (
                            <span className="text-slate-400">
                              {isSorted ? (
                                effectiveSortDir === "asc" ? (
                                  <ArrowUp size={12} className="text-navy" />
                                ) : (
                                  <ArrowDown size={12} className="text-navy" />
                                )
                              ) : (
                                <ArrowUpDown size={11} />
                              )}
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-border-warm/70 bg-white">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumnCount}
                    className="px-6 py-14 text-center"
                  >
                    <div className="mx-auto flex max-w-sm flex-col items-center justify-center space-y-2 text-center">
                      <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-xl border border-border-warm bg-canvas-subtle text-slate-500">
                        {emptyIcon || (
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M22 12h-6l-2 3h-4l-2-3H2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-7Z" />
                            <path d="M5.45 5.11 2 12v0a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v0l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                          </svg>
                        )}
                      </div>
                      <p className="m-0 text-sm font-semibold text-navy">
                        {emptyTitle || "No records found"}
                      </p>
                      <p className="m-0 text-xs text-slate-500 leading-relaxed">
                        {emptyDescription ||
                          "There are no entries to display in this view."}
                      </p>
                      {emptyAction && <div className="pt-2">{emptyAction}</div>}
                    </div>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => {
                  const checked = selectedIds.includes(row.original.id);
                  return (
                    <tr
                      key={row.id}
                      onClick={row.original.onClick}
                      className={cn(
                        "transition-colors duration-150",
                        checked ? "bg-gold-bg/40" : "hover:bg-canvas-subtle/80",
                        row.original.onClick && "cursor-pointer active:bg-canvas-subtle",
                      )}
                    >
                      {row.getVisibleCells().map((cell) => {
                        const meta = cell.column.columnDef.meta as
                          | TableColumnMeta
                          | undefined;
                        const isSelection = meta?.isSelection;
                        const align = meta?.align ?? "left";
                        const width = meta?.width;

                        if (isSelection) {
                          return (
                            <td
                              key={cell.id}
                              onClick={(e) => e.stopPropagation()}
                              className={cn(
                                "px-4 border-b border-border-warm/70 align-middle",
                                density === "compact" ? "py-2.5" : "py-3.5",
                              )}
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </td>
                          );
                        }

                        return (
                          <td
                            key={cell.id}
                            style={{ width }}
                            className={cn(
                              "px-4 border-b border-border-warm/70 align-middle text-[13px] text-slate-800",
                              density === "compact" ? "py-2.5" : "py-3.5",
                              align === "right" && "text-right",
                              align === "center" && "text-center",
                            )}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      {footer
        ? footer
        : pagingLabel && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-warm bg-canvas-subtle/60 px-5 py-3 text-xs text-slate-500">
              <span>{pagingLabel}</span>
            </div>
          )}
    </div>
  );
};

export default Table;
