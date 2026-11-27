import React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  variant?: "default" | "circular" | "rounded" | "text";
}

export function Skeleton({
  className,
  variant = "default",
  ...props
}: SkeletonProps) {
  const variantStyles = {
    default: "rounded-md",
    circular: "rounded-full",
    rounded: "rounded-xl",
    text: "rounded h-4 w-full",
  };

  return (
    <div
      className={cn(
        "motion-safe:animate-pulse bg-gradient-to-r from-[#F0ECE1] via-[#E8E2D5] to-[#F0ECE1]",
        variantStyles[variant],
        className,
      )}
      {...props}
    />
  );
}

export function TableSkeleton({
  rows = 5,
  columns: _columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="w-full divide-y divide-line">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="h-4 w-1/4 rounded" />
          <Skeleton className="h-4 w-1/4 rounded" />
          <Skeleton className="h-4 w-1/6 rounded" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-4 w-1/6 rounded ml-auto" />
        </div>
      ))}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="relative flex flex-col justify-between rounded-2xl border border-border-warm bg-white p-5 shadow-xs motion-safe:animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-3 w-24 rounded" />
          <div className="flex items-baseline gap-2">
            <Skeleton className="h-7 w-16 rounded" />
            <Skeleton className="h-3.5 w-12 rounded" />
          </div>
        </div>
        <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
      </div>
      <div className="mt-4 border-t border-line/60 pt-3">
        <Skeleton className="h-3 w-32 rounded" />
      </div>
    </div>
  );
}
