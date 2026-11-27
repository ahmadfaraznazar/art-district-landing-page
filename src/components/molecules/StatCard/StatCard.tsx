import { type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type StatCardVariant =
  | "brand"
  | "success"
  | "info"
  | "warning"
  | "danger"
  | "purple";

export interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: ReactNode;
  subtitle?: string;
  trend?: {
    value: number;
    label: string;
    isPositive?: boolean;
  };
  linkTo?: string;
  variant?: StatCardVariant;
  className?: string;
}

const DEFAULT_VARIANT = {
  iconContainer: "bg-[#F8F4EB] text-[#87672B] border border-[#E8D5B5]/60",
  trendBadge: "bg-[#F8F4EB] text-[#87672B] border border-[#E8D5B5]/60",
};

const variantStyles: Record<
  StatCardVariant,
  { iconContainer: string; trendBadge: string }
> = {
  brand: DEFAULT_VARIANT,
  success: {
    iconContainer: "bg-slate-50 text-emerald-700 border border-slate-200/80",
    trendBadge: "bg-emerald-50 text-emerald-800 border border-emerald-200/80",
  },
  info: {
    iconContainer: "bg-slate-50 text-slate-600 border border-slate-200/80",
    trendBadge: "bg-slate-100 text-slate-700 border border-slate-200",
  },
  warning: {
    iconContainer: "bg-slate-50 text-amber-700 border border-slate-200/80",
    trendBadge: "bg-amber-50 text-amber-800 border border-amber-200/80",
  },
  danger: {
    iconContainer: "bg-slate-50 text-rose-700 border border-slate-200/80",
    trendBadge: "bg-rose-50 text-rose-800 border border-rose-200/80",
  },
  purple: {
    iconContainer: "bg-slate-50 text-slate-600 border border-slate-200/80",
    trendBadge: "bg-purple-50 text-purple-800 border border-purple-200/80",
  },
};

/**
 * Splits a stat value into a primary value and a neutral unit/descriptor,
 * matching the executive style of attendance and leave cards.
 */
function parseStatValue(
  value: string | number,
  explicitUnit?: string,
): { primary: string | number; unit?: string; isText?: boolean } {
  if (typeof value === "number") {
    return { primary: value, unit: explicitUnit };
  }

  if (explicitUnit !== undefined) {
    return { primary: value, unit: explicitUnit };
  }

  const str = String(value).trim();

  // Pattern: leading number/percentage/metric (e.g., "25", "25.5", "96%", "≤ 100m", "50m", "+4")
  // followed by whitespace and unit/descriptor words (e.g. "Records", "Employees", "Ending This Month")
  const match = str.match(
    /^([≤≥~±+]?\s*[\d,]+(?:\.\d+)?(?:%|[a-zA-Z]{1,3})?)\s+([A-Za-z0-9·.\- /()]+)$/,
  );
  if (match && match[1]) {
    return {
      primary: match[1],
      unit: match[2],
    };
  }

  // Pure numeric / metric / percentage (e.g. "25", "96%", "≤ 100m", "11h")
  const isNumericOnly = /^[≤≥~±+]?\s*[\d,]+(?:\.\d+)?(?:%|[a-zA-Z]{1,3})?$/.test(
    str,
  );
  if (isNumericOnly) {
    return { primary: str };
  }

  // Otherwise, it's textual (e.g., "Company-Wide", "My Team Hierarchy")
  return { primary: str, isText: true };
}

export function StatCard({
  label,
  value,
  unit,
  icon,
  subtitle,
  trend,
  linkTo,
  variant = "brand",
  className,
}: StatCardProps) {
  const currentVariant = variantStyles[variant] ?? DEFAULT_VARIANT;
  const { primary, unit: displayUnit, isText } = parseStatValue(value, unit);

  const cardContent = (
    <div
      className={cn(
        "group relative flex flex-col justify-between rounded-2xl border border-[#E7E1D5] bg-white p-5 transition-[transform,border-color,box-shadow] duration-150 ease-[var(--ease-out)]",
        linkTo
          ? "cursor-pointer hover:border-[#D1C7B7] hover:shadow-xs active:scale-[0.99]"
          : "hover:border-[#D1C7B7]",
        className,
      )}
    >
      {/* Top Section: Stacked Metrics (Left) & Squircle Icon (Right) */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <span className="block truncate text-xs font-medium text-slate-500">
            {label}
          </span>
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span
              className={cn(
                isText
                  ? "truncate text-[20px] font-semibold leading-tight sm:text-[22px]"
                  : "text-[26px] font-semibold leading-tight tracking-tight tabular-nums sm:text-[28px]",
                "text-navy",
              )}
            >
              {primary}
            </span>
            {displayUnit && (
              <span className="text-xs font-medium text-slate-500">
                {displayUnit}
              </span>
            )}
            {trend && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium border",
                  currentVariant.trendBadge,
                )}
              >
                {trend.isPositive ? "+" : ""}
                {trend.value}%
              </span>
            )}
          </div>
        </div>

        {icon && (
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors [&>svg]:h-[16px] [&>svg]:w-[16px]",
              currentVariant.iconContainer,
            )}
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
      </div>

      {/* Structured Grounded Footer */}
      {(subtitle || trend?.label) && (
        <div className="mt-4 flex items-center justify-between border-t border-line/60 pt-3 text-xs text-slate">
          <span className="truncate">{subtitle ?? trend?.label}</span>
        </div>
      )}
    </div>
  );

  if (linkTo) {
    return (
      <Link
        href={linkTo}
        className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
      >
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
