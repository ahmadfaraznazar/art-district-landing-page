"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Text, Caption } from "@/components/atoms/Typography";

export interface FeatureTileProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  variant?: "stat" | "amenity";
  className?: string;
}

/**
 * Reusable icon + text tile for key property highlights and amenities.
 */
export function FeatureTile({
  icon: IconComponent,
  title,
  subtitle,
  variant = "stat",
  className,
}: FeatureTileProps) {
  if (variant === "amenity") {
    return (
      <div
        className={cn(
          "flex items-start gap-3.5 rounded-xl border border-line bg-paper p-4 transition-colors hover:border-gold/60",
          className,
        )}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold-bg text-gold-deep">
          <IconComponent className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 pt-0.5">
          <Text className="font-medium text-ink leading-snug">
            {title}
          </Text>
          {subtitle && (
            <Caption className="mt-1 block text-slate">{subtitle}</Caption>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center text-center rounded-xl border border-line bg-paper px-4 py-5 shadow-2xs transition-colors hover:border-gold/60",
        className,
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-navy/5 text-navy">
        <IconComponent className="h-5 w-5" aria-hidden="true" />
      </div>
      <Text className="font-semibold text-ink leading-snug">
        {title}
      </Text>
      {subtitle && (
        <Caption className="mt-1 text-slate">{subtitle}</Caption>
      )}
    </div>
  );
}
