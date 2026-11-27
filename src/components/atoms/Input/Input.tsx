'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type InputSize = 'sm' | 'md' | 'lg';
type InputVariant = 'default' | 'sharp';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  inputSize?: InputSize;
  variant?: InputVariant;
  error?: boolean;
  errorMessage?: string;
  helperText?: string;
}

const sizeStyles: Record<InputSize, string> = {
  sm: 'h-8 px-2.5 text-xs',
  md: 'h-10 px-3 text-sm',
  lg: 'h-12 px-4 text-base',
};

const variantStyles: Record<InputVariant, string> = {
  default: 'input-base transition-colors duration-150',
  sharp:
    'w-full h-10 px-3 bg-white border border-[#D4D4D4] text-base sm:text-xs text-[#141414] placeholder-[#8A8A8A] rounded-[2px] focus:outline-none focus:border-[#141414] transition-colors',
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      inputSize = 'md',
      variant = 'default',
      error,
      errorMessage,
      helperText,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const isError = Boolean(error || errorMessage);
    const hasHelper = Boolean(errorMessage || helperText);
    const helperId = id && hasHelper ? `${id}-helper` : undefined;

    const inputNode = (
      <input
        ref={ref}
        id={id}
        className={cn(
          variantStyles[variant],
          variant === 'default' && sizeStyles[inputSize],
          isError &&
            'border-rose-400 bg-rose-50/20 text-rose-900 placeholder:text-rose-300 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/25',
          className
        )}
        aria-invalid={isError ? 'true' : undefined}
        aria-describedby={helperId}
        {...props}
      />
    );

    if (!errorMessage && !helperText) {
      return inputNode;
    }

    return (
      <div className="w-full space-y-1.5">
        {inputNode}
        {errorMessage ? (
          <p id={helperId} className="text-[11.5px] font-medium text-rose-600" role="alert">
            {errorMessage}
          </p>
        ) : (
          <p id={helperId} className="text-[11.5px] text-slate-500">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input, type InputProps, type InputSize };
