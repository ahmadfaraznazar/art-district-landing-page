import { type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
  /** Surface treatment. Defaults to `paper` (the original white card). */
  variant?: "paper" | "cream" | "navy" | "goldTint";
  style?: CSSProperties;
}

const paddingStyles = {
  none: "",
  sm: "p-4",
  md: "p-5",
  lg: "p-7",
};

const variantStyles = {
  paper: "bg-white border border-border-warm shadow-xs",
  cream: "bg-cream border border-border-warm shadow-xs",
  navy: "bg-navy border border-navy-2 text-white shadow-card",
  goldTint: "bg-gold-bg border border-gold-light shadow-xs",
};

function Card({
  children,
  className,
  hoverable = false,
  padding = "md",
  variant = "paper",
  style,
}: CardProps) {
  return (
    <div
      style={style}
      className={cn(
        "rounded-2xl transition-all duration-200",
        variantStyles[variant],
        paddingStyles[padding],
        hoverable && "cursor-pointer hover:border-border-subtle hover:shadow-md",
        className,
      )}
    >
      {children}
    </div>
  );
}


interface CardHeaderProps {
  children: ReactNode;
  className?: string;
}

function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between pb-4", className)}>
      {children}
    </div>
  );
}

interface CardContentProps {
  children: ReactNode;
  className?: string;
}

function CardContent({ children, className }: CardContentProps) {
  return <div className={cn(className)}>{children}</div>;
}

interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-3 pt-4 border-t border-line",
        className,
      )}
    >
      {children}
    </div>
  );
}

export { Card, CardHeader, CardContent, CardFooter };
export type {
  CardProps,
  CardHeaderProps,
  CardContentProps,
  CardFooterProps,
};
export type CardVariant = NonNullable<CardProps["variant"]>;
