import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export function DataTable({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'w-full overflow-x-auto rounded-[var(--radius-md)] border border-border bg-surface',
        className
      )}
    >
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  );
}

export function TableHeader({ children }: { children: ReactNode }) {
  return (
    <thead className="border-b border-border bg-subtle/70">
      <tr>{children}</tr>
    </thead>
  );
}

export function TableHead({
  children,
  align = 'left',
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement> & { align?: 'left' | 'right' | 'center' }) {
  return (
    <th
      scope="col"
      className={cn(
        'px-4 py-2.5 text-[12px] font-medium text-ink-secondary whitespace-nowrap select-none',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-border">{children}</tbody>;
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
  interactive?: boolean;
  indicator?: 'waiting-us' | 'waiting-client' | 'none';
  onActivate?: () => void;
}

export function TableRow({
  children,
  selected = false,
  interactive = false,
  indicator = 'none',
  onActivate,
  className,
  onClick,
  onKeyDown,
  ...props
}: TableRowProps) {
  const isClickable = interactive || Boolean(onActivate) || Boolean(onClick);

  return (
    <tr
      tabIndex={isClickable ? 0 : undefined}
      aria-selected={selected || undefined}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onActivate?.();
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || !isClickable) return;
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onActivate?.();
        }
      }}
      data-indicator={indicator !== 'none' ? indicator : undefined}
      className={cn(
        'group transition-colors duration-150 ease-out',
        selected ? 'bg-accent-soft/60' : 'bg-surface',
        isClickable &&
          'cursor-pointer hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent',
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

export function TableCell({
  children,
  align = 'left',
  numeric = false,
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & {
  align?: 'left' | 'right' | 'center';
  numeric?: boolean;
}) {
  return (
    <td
      className={cn(
        'px-4 py-3 text-[13.5px] text-ink align-middle',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        numeric && 'tabular-nums whitespace-nowrap',
        className
      )}
      {...props}
    >
      {children}
    </td>
  );
}
