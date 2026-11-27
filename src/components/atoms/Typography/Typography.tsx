import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/* --- Heading Components --- */

interface HeadingProps {
  children: ReactNode;
  className?: string;
}

function H1({ children, className }: HeadingProps) {
  return (
    <h1 className={cn('font-display text-3xl font-bold tracking-tight text-navy', className)}>
      {children}
    </h1>
  );
}

function H2({ children, className }: HeadingProps) {
  return (
    <h2 className={cn('font-display text-2xl font-bold tracking-tight text-navy', className)}>
      {children}
    </h2>
  );
}

function H3({ children, className }: HeadingProps) {
  return (
    <h3 className={cn('font-display text-lg font-semibold tracking-[-0.015em] text-navy', className)}>
      {children}
    </h3>
  );
}

function H4({ children, className }: HeadingProps) {
  return (
    <h4 className={cn('font-sans text-[15px] font-semibold tracking-[-0.01em] text-navy', className)}>
      {children}
    </h4>
  );
}

/* --- Text Components --- */

interface TextProps {
  children: ReactNode;
  className?: string;
  as?: 'p' | 'span' | 'div';
  muted?: boolean;
}

function Text({ children, className, as: Component = 'p', muted }: TextProps) {
  return (
    <Component
      className={cn(
        'font-sans text-sm leading-relaxed',
        muted ? 'text-slate-500' : 'text-navy',
        className
      )}
    >
      {children}
    </Component>
  );
}

interface CaptionProps {
  children: ReactNode;
  className?: string;
}

function Caption({ children, className }: CaptionProps) {
  return (
    <span className={cn('font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500', className)}>
      {children}
    </span>
  );
}

interface MonoProps {
  children: ReactNode;
  className?: string;
}

function Mono({ children, className }: MonoProps) {
  return (
    <span className={cn('font-mono text-xs font-medium text-navy tabular-nums', className)}>
      {children}
    </span>
  );
}

export { H1, H2, H3, H4, Text, Caption, Mono };
export type { HeadingProps, TextProps, CaptionProps, MonoProps };
