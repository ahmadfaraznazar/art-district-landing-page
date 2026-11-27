'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant =
  | 'primary'
  | 'default'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'gold'
  | 'danger'
  | 'danger-ghost'
  | 'destructive';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-navy text-white border-navy hover:bg-navy-2 active:bg-navy-3 shadow-sm',
  default:
    'bg-white text-navy border border-border-warm hover:bg-canvas-subtle hover:border-border-subtle active:bg-canvas-subtle/80 shadow-2xs',
  gold:
    'bg-gold-deep text-white border-gold-deep hover:bg-gold active:bg-gold-deep shadow-sm',
  secondary:
    'bg-white text-navy border border-border-warm hover:bg-canvas-subtle hover:border-border-subtle active:bg-canvas-subtle/80 shadow-2xs',
  outline:
    'bg-white text-navy border border-border-warm hover:bg-canvas-subtle hover:border-border-subtle hover:text-navy-deep active:bg-canvas-subtle/80 shadow-2xs',
  ghost:
    'text-slate hover:text-navy hover:bg-canvas-subtle border-transparent',
  danger:
    'bg-red-bg text-red border-red-bg hover:bg-red hover:text-white',
  'danger-ghost':
    'bg-white text-red border border-border-subtle hover:bg-red-bg active:bg-red-bg',
  destructive:
    'bg-red text-white border-red hover:bg-red/90 active:bg-red/80',
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: 'h-7 px-2.5 text-[11px] gap-1 rounded-lg',
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-xl',
  md: 'h-9 px-3.5 text-xs font-semibold gap-2 rounded-xl',
  lg: 'h-10 px-4 text-[13px] font-semibold gap-2.5 rounded-xl',
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      className,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          'relative inline-flex items-center justify-center font-semibold font-sans transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out)] select-none cursor-pointer',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep border',
          'active:scale-[0.97]',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 disabled:pointer-events-none',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <svg
              className="animate-[spin_750ms_linear_infinite] h-4 w-4"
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
          </span>
        )}
        <span
          className={cn(
            'inline-flex items-center justify-center gap-inherit',
            sizeStyles[size].split(' ').find((c) => c.startsWith('gap-')),
            isLoading && 'opacity-0 pointer-events-none'
          )}
        >
          {leftIcon}
          {children}
          {rightIcon}
        </span>
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, type ButtonProps, type ButtonVariant, type ButtonSize };
