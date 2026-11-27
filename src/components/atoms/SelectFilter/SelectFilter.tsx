"use client";

import { cn } from "@/lib/utils";

export interface SelectFilterOption {
  label: string;
  value: string;
}

export interface SelectFilterProps {
  options: Array<string | SelectFilterOption>;
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  /** "md" = list-page filter rows, "sm" = compact card segmented toggle (dashboard). */
  size?: "md" | "sm";
  className?: string;
}

function normalize(
  o: string | SelectFilterOption
): SelectFilterOption {
  return typeof o === "string" ? { label: o, value: o } : o;
}

/**
 * Single-choice segmented control, matching the redesign's filter chips
 * (e.g. "TYPE" row on the Leads screen).
 */
export const SelectFilter = ({
  options,
  value,
  onChange,
  ariaLabel = "Select filter",
  size = "md",
  className,
}: SelectFilterProps) => {
  const opts = options.map(normalize);

  return (
    <div
      className={cn("inline-flex items-center rounded-[10px]", className)}
      style={{
        background: "#F4F1E9",
        border: "1px solid #EAE4D8",
        padding: size === "sm" ? 3 : 4,
        ...(size === "sm" ? { borderRadius: "9px" } : {}),
      }}
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {opts.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className="cursor-pointer"
            style={{
              padding: size === "sm" ? "5px 11px" : "6px 13px",
              borderRadius: size === "sm" ? "7px" : "8px",
              border: "none",
              fontSize: size === "sm" ? "12px" : "12.5px",
              fontWeight: active ? 600 : 400,
              whiteSpace: "nowrap",
              background: active ? "#FFFFFF" : "transparent",
              color: active ? "#17212F" : "#7D8290",
              boxShadow: active ? "0 1px 2px rgba(23,33,47,0.08)" : "none",
              transition: "background 120ms ease, color 120ms ease",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
};

export { SelectFilter as default };