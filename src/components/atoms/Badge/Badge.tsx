import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

type BadgeVariant =
  | "slate"
  | "green"
  | "coral"
  | "red"
  | "blue"
  | "gold"
  | "purple";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  slate: "bg-[#f1ede4] text-[#5a5346] border border-[#e5e0d3]",
  green: "bg-green-bg text-[#1f5a41] border border-[#cfe3d7]",
  coral: "bg-coral-bg text-[#8e3f21] border border-[#ead3c6]",
  red: "bg-red-bg text-[#7b2626] border border-[#efd3d0]",
  blue: "bg-blue-bg text-[#273f64] border border-[#d3dff0]",
  gold: "bg-gold-bg text-gold-deep border border-gold-light",
  purple: "bg-purple-bg text-purple border border-[#ddd5ee]",
};

function Badge({ variant = "slate", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap tracking-wide shadow-2xs",
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export { Badge, type BadgeProps, type BadgeVariant };
