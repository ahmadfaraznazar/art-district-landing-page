"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface CopyButtonProps {
  text: string;
  variant?: "icon" | "button" | "pill";
  size?: "xs" | "sm" | "md" | "lg";
  label?: string;
  copiedText?: string;
  className?: string;
}

export function CopyButton({
  text,
  variant = "icon",
  size = "md",
  label = "Copy link",
  copiedText = "Copied!",
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(copiedText || "Copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
      toast.error("Failed to copy to clipboard.");
    }
  };

  const sizeClasses = {
    xs: "h-6 px-1.5 text-[11px] font-medium rounded-md gap-1",
    sm: "h-8 px-2 text-xs font-medium rounded-lg gap-1.5",
    md: "h-9 px-3 text-xs font-semibold rounded-xl gap-2",
    lg: "h-10 px-4 text-sm font-semibold rounded-xl gap-2",
  };

  const iconSizes = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
  };

  if (variant === "icon") {
    const iconSizeClasses = {
      xs: "h-5 w-5 rounded-md",
      sm: "h-8 w-8 rounded-lg",
      md: "h-9 w-9 rounded-xl",
      lg: "h-10 w-10 rounded-xl",
    };

    return (
      <button
        type="button"
        onClick={handleCopy}
        title={copied ? copiedText : label}
        aria-label={copied ? copiedText : label}
        className={cn(
          "relative inline-flex items-center justify-center shrink-0 transition-[transform,background-color,border-color,color,box-shadow] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold/50 cursor-pointer",
          size === "xs"
            ? copied
              ? "bg-emerald-50 text-emerald-600 scale-105"
              : "text-slate-400 hover:text-navy hover:bg-slate-100/80 active:scale-95"
            : copied
            ? "bg-emerald-50 border-emerald-300 text-emerald-600 scale-105 border shadow-2xs"
            : "bg-surface-50 border-line text-slate hover:text-ink hover:bg-white hover:border-slate-300 active:scale-95 border shadow-2xs",
          iconSizeClasses[size],
          className
        )}
      >
        {copied ? (
          <Check size={iconSizes[size]} className="animate-in zoom-in-75 duration-200" />
        ) : (
          <Copy size={iconSizes[size]} />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedText : label}
      className={cn(
        "inline-flex items-center justify-center shrink-0 transition-[transform,background-color,border-color,color,box-shadow] duration-200 border shadow-2xs outline-none focus-visible:ring-2 focus-visible:ring-gold/50",
        copied
          ? "bg-emerald-50 border-emerald-300 text-emerald-700 font-semibold"
          : "bg-navy border-navy text-white hover:bg-navy-2 active:scale-95",
        sizeClasses[size],
        className
      )}
    >
      {copied ? (
        <>
          <Check size={iconSizes[size]} className="animate-in zoom-in-75 duration-200 text-emerald-600" />
          <span>{copiedText}</span>
        </>
      ) : (
        <>
          <Copy size={iconSizes[size]} />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
