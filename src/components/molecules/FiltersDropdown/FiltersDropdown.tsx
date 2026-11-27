"use client";

import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterOption {
  label: string;
  value: string;
}

export interface DropdownFilterItem {
  id?: string;
  label: string;
  placeholder?: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  /** Value representing the unselected/cleared state. Defaults to "" or "all". */
  defaultValue?: string;
}

export interface FiltersDropdownProps {
  /** Array of filter definitions to render inside the dropdown panel. */
  filters: DropdownFilterItem[];
  /** Label for the trigger button — defaults to "Filters". */
  label?: string;
  /** Button size: "sm" (compact, matching standard toolbar buttons) or "md". Defaults to "sm". */
  size?: "sm" | "md";
  /** Optional callback triggered when all filters are cleared. */
  onResetAll?: () => void;
  /** Alignment of the popover relative to the trigger. Defaults to "right". */
  align?: "left" | "right";
  /** Width mode: "compact" (~320px) or "wide" (~480px with 2 columns). Defaults to wide if > 3 filters. */
  variant?: "compact" | "wide";
  /** Optional title shown inside panel header. */
  panelTitle?: string;
  className?: string;
}

function getDefaultValue(f: DropdownFilterItem): string {
  if (f.defaultValue !== undefined) return f.defaultValue;
  const hasAll = f.options.some((o) => o.value === "all");
  return hasAll ? "all" : "";
}

function isFilterActive(f: DropdownFilterItem): boolean {
  const def = getDefaultValue(f);
  return Boolean(f.value) && f.value !== def && f.value !== "" && f.value !== "all";
}

/**
 * Reusable "Filters" dropdown button and popover panel powered by Radix UI Popover:
 * - Floating portal rendering: never clips behind screen edges, tables, or cards
 * - Boundary-aware collision detection: auto-adjusts within viewport on mobile and tablet
 * - Keeps listing toolbars compact and uncluttered while providing a dedicated filtering panel
 */
export function FiltersDropdown({
  filters,
  label = "Filters",
  size = "sm",
  onResetAll,
  align = "right",
  variant,
  panelTitle = "Filters",
  className,
}: FiltersDropdownProps) {
  const [open, setOpen] = useState(false);

  const activeFilters = filters.filter(isFilterActive);
  const activeCount = activeFilters.length;

  const handleClearAll = () => {
    filters.forEach((f) => {
      f.onChange(getDefaultValue(f));
    });
    if (onResetAll) {
      onResetAll();
    }
  };

  const isWide = variant ? variant === "wide" : filters.length > 2;

  return (
    <div className={cn("relative inline-block", className)}>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-expanded={open}
            aria-haspopup="dialog"
            className={cn(
              "inline-flex items-center transition-all cursor-pointer",
              size === "sm"
                ? "gap-1.5 rounded-[10px] border px-[11px] py-[6px] text-[11px] font-semibold shadow-2xs"
                : "gap-2 rounded-xl border px-3.5 py-2 text-[12.5px] font-bold shadow-xs",
              open || activeCount > 0
                ? "border-navy bg-white text-navy ring-1 ring-navy/20 shadow-sm"
                : "border-border-warm bg-white text-navy hover:border-gold-accent hover:bg-[#FDFCFA]",
            )}
          >
            <SlidersHorizontal
              size={size === "sm" ? 13 : 14}
              className={activeCount > 0 ? "text-gold-accent" : "text-slate"}
            />
            <span>{label}</span>

            {activeCount > 0 && (
              <span
                className={cn(
                  "grid place-items-center rounded-full bg-gold-accent font-extrabold text-white",
                  size === "sm"
                    ? "h-4 min-w-4 px-1 text-[9.5px]"
                    : "h-4.5 min-w-4.5 px-1.5 text-[10px]",
                )}
              >
                {activeCount}
              </span>
            )}

            <ChevronDown
              size={size === "sm" ? 12 : 13}
              className={cn(
                "text-slate transition-transform duration-200",
                open && "rotate-180 text-navy",
              )}
            />
          </button>
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Content
            align={align === "left" ? "start" : "end"}
            sideOffset={8}
            collisionPadding={16}
            className={cn(
              "z-[100] rounded-2xl border border-border-warm bg-white p-5 shadow-[0_24px_64px_rgba(23,33,47,0.24)] animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-150 outline-hidden",
              isWide
                ? "w-[min(480px,calc(100vw-2rem))]"
                : "w-[min(320px,calc(100vw-2rem))]",
              "max-w-[calc(100vw-2rem)]",
            )}
          >
            {/* Panel Header */}
            <div className="flex items-center justify-between border-b border-[#F4F1E9] pb-3 mb-4">
              <div>
                <h4 className="font-display text-[16px] font-bold text-navy">
                  {panelTitle}
                </h4>
                <p className="text-[11.5px] text-slate">
                  {activeCount > 0
                    ? `${activeCount} ${activeCount === 1 ? "filter" : "filters"} applied`
                    : "Refine listing records by criteria"}
                </p>
              </div>

              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
                >
                  <X size={12} />
                  <span>Reset all</span>
                </button>
              )}
            </div>

            {/* Form Fields Grid */}
            <div
              className={cn(
                "gap-3.5",
                isWide ? "grid grid-cols-1 sm:grid-cols-2" : "flex flex-col",
              )}
            >
              {filters.map((filter) => {
                const active = isFilterActive(filter);
                const def = getDefaultValue(filter);
                const hasDefaultOption = filter.options.some(
                  (opt) =>
                    opt.value === "" || opt.value === "all" || opt.value === def,
                );

                return (
                  <div key={filter.id || filter.label} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate">
                        {filter.label}
                      </label>
                      {active && (
                        <button
                          type="button"
                          onClick={() => filter.onChange(def)}
                          className="text-[10px] font-semibold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <select
                        value={filter.value}
                        onChange={(e) => filter.onChange(e.target.value)}
                        className={cn(
                          "input-base w-full pr-8 text-[12.5px] font-medium appearance-none cursor-pointer bg-[#FDFCFA]",
                          active && "border-navy text-navy font-semibold",
                        )}
                      >
                        {!hasDefaultOption && (
                          <option value={def}>
                            {filter.placeholder || `All ${filter.label}`}
                          </option>
                        )}
                        {filter.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={13}
                        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Panel Footer */}
            <div className="mt-5 flex items-center justify-between border-t border-[#F4F1E9] pt-3.5">
              <span className="text-xs text-slate-500">
                {activeCount === 0
                  ? "No active filters"
                  : `${activeCount} active`}
              </span>

              <div className="flex items-center gap-2">
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="rounded-xl border border-border-warm bg-white px-3 py-1.5 text-[12px] font-semibold text-slate hover:text-navy hover:bg-[#FDFCFA] transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-navy px-4 py-1.5 text-[12px] font-bold text-white shadow-xs hover:bg-navy/90 transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
