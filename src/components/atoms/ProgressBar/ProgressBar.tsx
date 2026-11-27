import { cn } from "@/lib/utils";

export type ProgressBarTone =
  | "gold"
  | "green"
  | "coral"
  | "red"
  | "blue"
  | "purple";

export interface ProgressBarProps {
  /** Completion percentage. Values outside 0–100 are clamped. */
  value: number;
  /** Flat fill colour. Ignored when `gradient` is set. */
  tone?: ProgressBarTone;
  size?: "sm" | "md";
  /** `dark` renders a translucent track for navy/hero cards. */
  track?: "light" | "dark";
  /** Brand gold → emerald gradient fill (dashboard attendance rate). */
  gradient?: boolean;
  /** Optional caption rendered above the bar. */
  label?: string;
  /** Overrides the default `NN%` value caption. */
  valueLabel?: string;
  /** Show the value caption even without a label. */
  showValue?: boolean;
  className?: string;
}

const toneStyles: Record<ProgressBarTone, string> = {
  gold: "bg-gold",
  green: "bg-green",
  coral: "bg-coral",
  red: "bg-red",
  blue: "bg-blue",
  purple: "bg-purple",
};

const sizeStyles = {
  sm: "h-1.5",
  md: "h-2",
} as const;

/**
 * Linear progress indicator. Extracted from the inline bars previously
 * duplicated across the dashboard and leave-balance cards.
 */
export function ProgressBar({
  value,
  tone = "gold",
  size = "sm",
  track = "light",
  gradient = false,
  label,
  valueLabel,
  showValue = false,
  className,
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

  return (
    <div className={cn("w-full", className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between text-[12px] text-slate">
          {label ? <span>{label}</span> : <span />}
          <span className="font-semibold text-ink tabular-nums">
            {valueLabel ?? `${Math.round(pct)}%`}
          </span>
        </div>
      )}
      <div
        className={cn(
          "w-full overflow-hidden rounded-full",
          sizeStyles[size],
          track === "dark" ? "bg-white/10" : "bg-[#EFEAE0]",
        )}
      >
        <div
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
          className={cn(
            "h-full rounded-full transition-all duration-500",
            gradient
              ? "bg-gradient-to-r from-gold to-emerald-400"
              : toneStyles[tone],
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
