import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StackedCellProps {
  primary: ReactNode;
  secondary?: ReactNode;
  /** Extra slot below the secondary line — badges, chips, buttons. */
  node?: ReactNode;
  primaryMono?: boolean;
  className?: string;
}

/** Two-line (or three-line) table cell: strong primary over muted secondary. */
function StackedCell({
  primary,
  secondary,
  node,
  primaryMono = false,
  className,
}: StackedCellProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <span
        className={cn(
          "whitespace-nowrap text-[13px] font-semibold text-ink",
          primaryMono && "text-xs font-medium font-mono tabular-nums",
        )}
      >
        {primary}
      </span>
      {secondary && (
        <span className="text-xs leading-snug text-slate-500">{secondary}</span>
      )}
      {node}
    </div>
  );
}

export { StackedCell, type StackedCellProps };
