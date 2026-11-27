"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type IconButtonVariant = "secondary" | "ghost" | "danger" | "green" | "gold" | "primary";
export type IconButtonSize = "xs" | "sm" | "md" | "lg";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  isLoading?: boolean;
  title: string;
}

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      variant = "secondary",
      size = "sm",
      isLoading = false,
      title,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const variantStyles: Record<IconButtonVariant, string> = {
      primary:
        "text-white bg-navy border-navy hover:bg-navy-2 active:bg-navy-3 shadow-xs",
      secondary:
        "text-slate hover:text-navy border-border-warm hover:border-border-subtle bg-white hover:bg-canvas-subtle shadow-2xs",
      ghost:
        "text-slate hover:text-navy border-transparent hover:bg-canvas-subtle",
      danger:
        "text-rose-600 hover:text-rose-700 border-rose-200/60 hover:border-rose-300 bg-white hover:bg-rose-50/60 shadow-2xs",
      green:
        "text-emerald-700 hover:text-emerald-800 border-emerald-200/60 hover:border-emerald-300 bg-white hover:bg-emerald-50/60 shadow-2xs",
      gold:
        "text-gold-deep hover:text-gold-accent border-gold-deep/20 hover:border-gold-deep/40 bg-gold-bg/40 hover:bg-gold-bg/70 shadow-2xs",
    };

    const sizeStyles: Record<IconButtonSize, string> = {
      xs: "w-7 h-7 rounded-lg text-xs",
      sm: "w-8 h-8 rounded-xl text-xs",
      md: "w-9 h-9 rounded-xl text-sm",
      lg: "w-10 h-10 rounded-xl text-base",
    };

    return (
      <button
        ref={ref}
        type="button"
        title={title}
        aria-label={props["aria-label"] || title}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center border font-sans transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out)] cursor-pointer",
          "active:scale-95 disabled:active:scale-100",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <svg
            className="animate-spin h-3.5 w-3.5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          icon
        )}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";

export { IconButton };
