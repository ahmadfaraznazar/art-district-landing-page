'use client';

import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterControlProps {
  label: string;
  options: FilterOption[];
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

function FilterControl({ label, options, value, onChange, className }: FilterControlProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <label className="text-xs font-medium text-slate whitespace-nowrap">
        {label}
      </label>
      <div className="relative">
        <select
          value={value || ''}
          onChange={(e) => onChange?.(e.target.value)}
          className="input-base pr-8 text-sm appearance-none cursor-pointer"
        >
          <option value="">All</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate pointer-events-none"
        />
      </div>
    </div>
  );
}

export { FilterControl, type FilterControlProps, type FilterOption };
