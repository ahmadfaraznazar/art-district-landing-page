import { type LabelHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

function Label({ required, className, children, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        'text-sm font-medium text-ink select-none',
        className
      )}
      {...props}
    >
      {children}
      {required && (
        <span className="text-danger-500 ml-0.5" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}

export { Label, type LabelProps };
