"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/atoms/Button";
import {
  FilterControl,
  type FilterOption,
} from "@/components/molecules/FilterControl";

export interface PopoverFilter {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
}

interface FilterPopoverProps {
  filters: PopoverFilter[];
  /** Trigger label — defaults to "Filters". */
  label?: string;
  className?: string;
}

/**
 * "Filters" trigger button that opens a popover holding the secondary
 * dropdown filters — keeps the toolbar to a single row while the less
 * common filters stay one click away.
 */
function FilterPopover({ filters, label = "Filters", className }: FilterPopoverProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const activeCount = filters.filter((f) => f.value).length;

  function clearAll() {
    filters.forEach((f) => {
      if (f.value) f.onChange("");
    });
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        leftIcon={<SlidersHorizontal size={14} />}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        {label}
        {activeCount > 0 && (
          <span className="ml-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold-accent px-1 text-[9.5px] font-bold text-white">
            {activeCount}
          </span>
        )}
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label={`${label} panel`}
          className="absolute left-0 top-full z-50 mt-2 w-[300px] rounded-[14px] border border-border-warm bg-white p-4 shadow-[0_18px_44px_rgba(23,33,47,0.16)]"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6E7C90]">
              More filters
            </span>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="flex cursor-pointer items-center gap-1 text-[11.5px] font-semibold text-danger-ink transition-colors hover:text-[#7E3222]"
              >
                <X size={12} />
                Clear all
              </button>
            )}
          </div>
          <div className="flex flex-col gap-3">
            {filters.map((filter) => (
              <FilterControl
                key={filter.label}
                label={filter.label}
                options={filter.options}
                value={filter.value}
                onChange={filter.onChange}
                className="justify-between"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export { FilterPopover, type FilterPopoverProps };
