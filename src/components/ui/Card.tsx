import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type CardTone = 'default' | 'subtle' | 'waiting-us' | 'waiting-client' | 'quote';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  padding?: CardPadding;
  interactive?: boolean;
}

const toneClasses: Record<CardTone, string> = {
  default: 'bg-surface border-border',
  subtle: 'bg-subtle/75 border-border',
  'waiting-us': 'bg-us-bg border-us-border',
  'waiting-client': 'bg-client-bg border-client-border',
  quote: 'bg-surface border-border-strong',
};

const paddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
};

export function Card({
  tone = 'default',
  padding = 'none',
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-md)] border',
        toneClasses[tone],
        paddingClasses[padding],
        interactive &&
          'transition-colors duration-150 ease-out hover:border-border-strong hover:bg-subtle/60',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-3 px-4 py-3.5 border-b border-border',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  className,
  as = 'h3',
}: {
  children: ReactNode;
  className?: string;
  as?: 'h2' | 'h3' | 'h4';
}) {
  const Tag = as;
  return (
    <Tag
      className={cn(
        'text-[15px] font-semibold tracking-[-0.01em] text-ink leading-[1.35]',
        className
      )}
    >
      {children}
    </Tag>
  );
}

export function CardDescription({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn('text-[13px] text-ink-secondary leading-[1.45] mt-0.5', className)}>
      {children}
    </p>
  );
}

export function CardBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('p-4', className)}>{children}</div>;
}

export function CardFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 px-4 py-3 border-t border-border bg-subtle/40 rounded-b-[var(--radius-md)]',
        className
      )}
    >
      {children}
    </div>
  );
}
