'use client';

import { type ReactNode } from 'react';
import { Label } from '@/components/atoms/Label';
import { Input } from '@/components/atoms/Input';
import { cn } from '@/lib/utils';

interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  id?: string;
  children?: ReactNode;
  className?: string;
  // Pass-through input props
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}

function FormField({
  label,
  error,
  hint,
  required,
  id,
  children,
  className,
  ...inputProps
}: FormFieldProps) {
  const fieldId = id || label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={fieldId} required={required}>
        {label}
      </Label>
      {children || (
        <Input
          id={fieldId}
          error={!!error}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          {...inputProps}
        />
      )}
      {error && (
        <p id={`${fieldId}-error`} className="text-xs text-danger-500" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${fieldId}-hint`} className="text-xs text-surface-400">
          {hint}
        </p>
      )}
    </div>
  );
}

export { FormField, type FormFieldProps };
