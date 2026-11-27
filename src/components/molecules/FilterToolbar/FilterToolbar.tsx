"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SearchInput } from "@/components/molecules/SearchInput";
import {
  FiltersDropdown,
  type FilterOption,
  type DropdownFilterItem,
} from "@/components/molecules/FiltersDropdown";
import { FilterControl } from "@/components/molecules/FilterControl";

export interface ToolbarFilter {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  defaultValue?: string;
  placeholder?: string;
}

export interface FilterToolbarProps {
  filters: ToolbarFilter[];
  /** Full-width top layer (view tabs + primary action) above the filter row. */
  header?: ReactNode;
  /** Node rendered before the search field (tabs, view switchers…). */
  leading?: ReactNode;
  /** Node rendered directly after the search field in the lower bar. */
  afterSearch?: ReactNode;
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  };
  /** Explicit override or extension for whether any filters/controls are active. */
  hasActive?: boolean;
  /** Optional callback fired when all filters are reset. */
  onResetAll?: () => void;
  /** Presentation mode for filters: "dropdown" (default single button) or "inline". */
  layout?: "dropdown" | "inline";
  /** Right-aligned action buttons for the toolbar. */
  actions?: ReactNode;
  className?: string;
}

function isFilterActive(f: ToolbarFilter): boolean {
  const def =
    f.defaultValue !== undefined
      ? f.defaultValue
      : f.options.some((o) => o.value === "all")
        ? "all"
        : "";
  return Boolean(f.value) && f.value !== def && f.value !== "" && f.value !== "all";
}

function getDefaultValue(f: ToolbarFilter): string {
  if (f.defaultValue !== undefined) return f.defaultValue;
  const hasAll = f.options.some((o) => o.value === "all");
  return hasAll ? "all" : "";
}

/**
 * Modern luxury listing toolbar. Organizes filters into a single reusable
 * FiltersDropdown button by default, keeping tables uncluttered.
 */
function FilterToolbar({
  filters,
  header,
  leading,
  afterSearch,
  search,
  hasActive,
  onResetAll,
  layout = "dropdown",
  actions,
  className,
}: FilterToolbarProps) {
  const hasActiveFilters =
    hasActive !== undefined
      ? hasActive
      : filters.some(isFilterActive) || Boolean(search?.value);

  const handleResetAll = () => {
    if (search) {
      search.onChange("");
    }
    filters.forEach((f) => {
      f.onChange(getDefaultValue(f));
    });
    if (onResetAll) {
      onResetAll();
    }
  };

  const hasEnclosingContent = Boolean(header || leading || search || afterSearch);

  const filtersElement = filters.length > 0 && (
    layout === "inline" ? (
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((filter) => (
          <FilterControl
            key={filter.label}
            label={filter.label}
            options={filter.options}
            value={filter.value}
            onChange={filter.onChange}
          />
        ))}
      </div>
    ) : (
      <div className="flex items-center gap-2">
        <FiltersDropdown
          filters={filters as DropdownFilterItem[]}
          onResetAll={handleResetAll}
          align="right"
          panelTitle="Filter Options"
        />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1 rounded-[10px] border border-rose-200 bg-rose-50 px-2.5 py-[6px] text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100 cursor-pointer"
          >
            <X size={12} />
            <span>Reset</span>
          </button>
        )}
      </div>
    )
  );

  // If there's no search, no leading control, and no header, don't show an empty lonely card!
  if (!hasEnclosingContent) {
    if (!filters.length && !actions) return null;
    return (
      <div
        className={cn(
          "flex flex-wrap items-center justify-end gap-2.5 py-1",
          className,
        )}
      >
        {actions}
        {filtersElement}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border border-border-warm bg-white shadow-xs transition-all duration-200",
        className,
      )}
    >
      {header && (
        <div className="flex items-center border-b border-[#F0EBE0] px-5 py-3.5">
          {header}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        {/* Left side: leading controls & search input */}
        <div className="flex flex-wrap items-center gap-3">
          {leading}
          {search && (
            <SearchInput
              value={search.value}
              onChange={search.onChange}
              placeholder={search.placeholder ?? "Search…"}
              className="w-full sm:w-64"
            />
          )}
          {afterSearch}
        </div>

        {/* Right side: actions beside filters */}
        <div className="ml-auto flex flex-wrap items-center gap-2.5">
          {actions}
          {filtersElement}
        </div>
      </div>
    </div>
  );
}

export { FilterToolbar };
