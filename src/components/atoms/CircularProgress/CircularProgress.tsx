"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface CircularProgressProps {
  /** Current value (e.g., remaining days or used hours) */
  current: number;
  /** Total value (e.g., annual quota) */
  total: number;
  /** Label underneath or centered */
  label: string;
  /** Optional subtitle or unit (e.g., "days", "hrs") */
  unit?: string;
  /** Brand tint color for the progress arc */
  tintColor?: string;
  /** Diameter in pixels (default: 84) */
  size?: number;
  /** Stroke width in pixels (default: 6) */
  strokeWidth?: number;
  className?: string;
}

export function CircularProgress({
  current,
  total,
  label,
  unit = "days",
  tintColor = "#C6A15B",
  size = 84,
  strokeWidth = 6,
  className,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = total > 0 ? total : 1;
  const percentage = Math.min(100, Math.max(0, (current / safeTotal) * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={cn("inline-flex flex-col items-center justify-center gap-2", className)}>
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="-rotate-90 transform"
          viewBox={`0 0 ${size} ${size}`}
          aria-hidden="true"
        >
          {/* Background track circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#EAE4D8"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="transition-colors"
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={tintColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-serif text-[17px] font-bold leading-none tracking-tight text-navy">
            {current}
          </span>
          <span className="mt-0.5 text-[10px] font-medium leading-none text-slate-500">
            / {total}
          </span>
        </div>
      </div>

      <div className="text-center">
        <p className="m-0 text-[12px] font-semibold text-ink">{label}</p>
        <span className="text-[10px] text-slate-500">{unit}</span>
      </div>
    </div>
  );
}
