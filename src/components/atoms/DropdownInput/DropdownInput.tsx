"use client";

import { forwardRef, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface DropdownInputProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Child `<option>` elements. */
  children?: ReactNode;
  /** When provided and no matching `<option>` is selected, renders a placeholder option. */
  placeholder?: string;
}

/**
 * Native select control styled exactly like the CRM `Input`
 * (background, border, radius, typography) plus a chevron affordance.
 * Use it wherever the design calls for an inline dropdown field.
 */
export const DropdownInput = forwardRef<HTMLSelectElement, DropdownInputProps>(
  (
    { className, children, placeholder, style, value, defaultValue, ...props },
    ref,
  ) => {
    const wrapperClassName = className
      ? className
          .split(/\s+/)
          .filter((c) => c !== "input-base")
          .join(" ")
      : "";

    return (
      <div className={cn("relative", wrapperClassName)}>
        <select
          ref={ref}
          value={value}
          // Only fall back to the placeholder option when the caller left the
          // select uncontrolled — supplying both would trip React's warning.
          defaultValue={
            defaultValue ?? (value === undefined ? "" : undefined)
          }
          className={cn("input-base appearance-none pr-9 cursor-pointer")}
          style={{ ...style }}
          {...props}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {children}
        </select>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8d8a80] pointer-events-none"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    );
  }
);

DropdownInput.displayName = "DropdownInput";

export { DropdownInput as default };