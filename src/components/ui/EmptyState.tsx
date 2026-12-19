import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center text-center rounded-[var(--radius-md)] border border-dashed border-border-strong bg-subtle/40',
        compact ? 'px-4 py-6' : 'px-6 py-10',
        className
      )}
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink-secondary">
        {icon}
      </div>
      <h3 className="text-[14px] font-semibold text-ink leading-[1.35]">{title}</h3>
      <p className="mt-1 max-w-[38ch] text-[13px] text-ink-secondary leading-[1.5]">
        {description}
      </p>
      {action && <div className="mt-4 flex items-center gap-2">{action}</div>}
    </div>
  );
}
