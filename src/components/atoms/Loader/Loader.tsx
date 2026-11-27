"use client";

import { cn } from "@/lib/utils";

export interface LoaderProps {
  label?: string;
  size?: "sm" | "md" | "lg";
  fullPage?: boolean;
  className?: string;
}

const sizeStyles = {
  sm: "h-5 w-5 border-2",
  md: "h-8 w-8 border-[3px]",
  lg: "h-11 w-11 border-4",
};

export function Loader({
  label = "Loading...",
  size = "md",
  fullPage = false,
  className,
}: LoaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3.5 p-6 text-center select-none animate-in fade-in duration-200",
        fullPage ? "min-h-[50vh] w-full" : "w-full py-8",
        className,
      )}
      role="status"
      aria-label={label || "Loading"}
    >
      <div
        className={cn(
          "animate-spin rounded-full border-border-subtle border-t-[#C6A15B]",
          sizeStyles[size],
        )}
      />
      {label && (
        <p className="text-[12px] font-bold tracking-[0.12em] uppercase text-gold-deep/80 font-sans">
          {label}
        </p>
      )}
    </div>
  );
}
