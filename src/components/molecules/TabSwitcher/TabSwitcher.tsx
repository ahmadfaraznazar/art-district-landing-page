"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TabOption {
  value: string;
  label: string;
  /** Small count chip shown after the label (e.g. pending approvals). */
  badge?: number;
  /** Tone for the count badge */
  badgeTone?: "default" | "gold" | "rose" | "emerald";
  /** Optional leading icon */
  icon?: ReactNode;
}

interface TabSwitcherProps {
  options: TabOption[];
  value: string;
  onChange: (value: string) => void;
  /** `pill` rounded-full, `solid` filled active navy, `segmented` rounded-xl standard SaaS tab bar */
  variant?: "pill" | "solid" | "segmented";
  size?: "sm" | "md";
  fullWidth?: boolean;
  className?: string;
}

/** Segmented pill switcher for list views (My Requests | Team Approvals). */
function TabSwitcher({
  options,
  value,
  onChange,
  variant = "segmented",
  size = "md",
  fullWidth = false,
  className,
}: TabSwitcherProps) {
  const isSegmented = variant === "segmented";
  const isSolid = variant === "solid";

  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex shrink-0 items-center gap-1 border border-border-warm bg-canvas-subtle p-1",
        isSegmented ? "rounded-xl" : "rounded-full",
        fullWidth && "w-full flex",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "group inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-semibold transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out)] active:scale-[0.98]",
              size === "sm"
                ? "px-2.5 py-1 text-[11.5px]"
                : "px-3.5 py-1.5 text-xs",
              isSegmented ? "rounded-lg" : "rounded-full",
              fullWidth && "flex-1",
              active
                ? isSolid
                  ? "border border-navy bg-navy text-white shadow-xs"
                  : "border border-border-warm bg-white text-navy shadow-xs"
                : isSegmented
                  ? "border border-transparent text-slate hover:text-navy hover:bg-white/60"
                  : "border border-border-warm bg-white text-slate hover:text-navy hover:border-border-subtle shadow-xs",
            )}
          >
            {option.icon && (
              <span
                className={cn(
                  "shrink-0 transition-colors [&>svg]:h-3.5 [&>svg]:w-3.5",
                  active
                    ? isSolid
                      ? "text-gold-light"
                      : "text-navy"
                    : "text-slate-400 group-hover:text-slate-600",
                )}
              >
                {option.icon}
              </span>
            )}
            <span>{option.label}</span>
            {option.badge !== undefined && option.badge > 0 && (
              <span
                className={cn(
                  "grid h-4 min-w-4 place-items-center rounded-full px-1.5 text-[9.5px] font-bold tabular-nums",
                  option.badgeTone === "rose"
                    ? active
                      ? isSolid
                        ? "bg-rose-500 text-white"
                        : "bg-rose-600 text-white"
                      : "bg-rose-100 text-rose-700"
                    : option.badgeTone === "gold"
                      ? active
                        ? isSolid
                          ? "bg-gold-light text-navy"
                          : "bg-gold-bg text-gold-deep border border-gold/30"
                        : "bg-gold-bg text-gold-deep"
                      : option.badgeTone === "emerald"
                        ? active
                          ? "bg-emerald-600 text-white"
                          : "bg-emerald-100 text-emerald-700"
                        : active
                          ? isSolid
                            ? "bg-white/20 text-white"
                            : "bg-gold-accent text-white"
                          : "bg-[#E3DCCB] text-slate-700",
                )}
              >
                {option.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export { TabSwitcher, type TabSwitcherProps, type TabOption };
