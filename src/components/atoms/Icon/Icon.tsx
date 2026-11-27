/**
 * Icon wrapper for Lucide React icons.
 *
 * Usage:
 * ```tsx
 * import { Calendar } from 'lucide-react';
 * <Icon icon={Calendar} size="md" />
 * ```
 */

import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface IconProps {
  icon: LucideIcon;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
};

function Icon({ icon: LucideIconComponent, size = 'md', className }: IconProps) {
  return (
    <LucideIconComponent
      size={sizeMap[size]}
      className={cn('shrink-0', className)}
      aria-hidden="true"
    />
  );
}

export { Icon, type IconProps };
