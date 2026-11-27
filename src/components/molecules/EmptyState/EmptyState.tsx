import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-6 text-center',
        className
      )}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-bg text-gold-deep [&>svg]:h-8 [&>svg]:w-8">
        {icon || <Inbox size={32} />}
      </div>
      <h3 className="mb-1 text-base font-semibold text-ink">{title}</h3>
      {description && (
        <p className="mb-4 max-w-sm text-sm text-slate">{description}</p>
      )}
      {action}
    </div>
  );
}

export { EmptyState, type EmptyStateProps };
