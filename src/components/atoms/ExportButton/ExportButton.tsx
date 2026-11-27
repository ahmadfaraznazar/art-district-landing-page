"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface ExportButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label?: string;
}

/** Export action button, styled as the redesign's "Export" table action. */
export const ExportButton = ({
  label = "Export",
  className,
  onClick,
  ...props
}: ExportButtonProps) => (
  <button
    type="button"
    onClick={(e) => {
      if (onClick) {
        e.stopPropagation();
        onClick(e);
      }
    }}
    className={cn(
      "inline-flex items-center gap-1.5 cursor-pointer transition-colors hover:opacity-70",
      className
    )}
    style={{
      background: "transparent",
      border: "none",
      color: "#2C4E86",
      fontSize: "12.5px",
      fontWeight: 600,
      whiteSpace: "nowrap",
    }}
    {...props}
  >
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
    {label}
  </button>
);