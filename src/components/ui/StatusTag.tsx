import type { ReactNode } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock,
  FolderKanban,
  Users,
  Receipt,
  UserPlus,
  TrendingUp,
} from 'lucide-react';
import { cn } from '../../lib/cn';

export type StatusTone =
  | 'waiting-us'
  | 'waiting-client'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral'
  | 'module';

export type ModuleKey = 'projects' | 'clients' | 'finance' | 'hiring' | 'sales';

export interface StatusTagProps {
  tone?: StatusTone;
  label: string;
  icon?: ReactNode;
  showDot?: boolean;
  className?: string;
}

const toneClasses: Record<StatusTone, string> = {
  'waiting-us': 'bg-us-bg text-us border-us-border',
  'waiting-client': 'bg-client-bg text-client border-client-border',
  success: 'bg-success-bg text-success border-success-border',
  warning: 'bg-warning-bg text-warning border-warning-border',
  danger: 'bg-danger-bg text-danger border-danger-border',
  neutral: 'bg-neutral-bg text-neutral border-neutral-border',
  module: 'bg-subtle text-ink-secondary border-border',
};

const dotClasses: Record<StatusTone, string> = {
  'waiting-us': 'bg-us-dot',
  'waiting-client': 'bg-client-dot',
  success: 'bg-success-dot',
  warning: 'bg-warning-dot',
  danger: 'bg-danger-dot',
  neutral: 'bg-neutral-dot',
  module: 'bg-ink-muted',
};

const defaultIcons: Partial<Record<StatusTone, ReactNode>> = {
  'waiting-us': <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />,
  'waiting-client': <ArrowDownLeft className="h-3 w-3 shrink-0" aria-hidden="true" />,
  success: <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />,
  warning: <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />,
  danger: <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />,
  neutral: <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />,
};

export function StatusTag({
  tone = 'neutral',
  label,
  icon,
  showDot = false,
  className,
}: StatusTagProps) {
  const renderedIcon = icon ?? (!showDot ? defaultIcons[tone] : undefined);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[var(--radius-xs)] border px-2 py-0.5 text-[12px] font-medium leading-[1.35] whitespace-nowrap shrink-0',
        toneClasses[tone],
        className
      )}
    >
      {showDot ? (
        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotClasses[tone])} aria-hidden="true" />
      ) : (
        renderedIcon
      )}
      <span>{label}</span>
    </span>
  );
}

export function WaitingTag({
  waitingOn,
  className,
}: {
  waitingOn: 'us' | 'client' | 'none';
  className?: string;
}) {
  if (waitingOn === 'us') {
    return <StatusTag tone="waiting-us" label="Waiting on us" className={className} />;
  }
  if (waitingOn === 'client') {
    return <StatusTag tone="waiting-client" label="Waiting on client" className={className} />;
  }
  return <StatusTag tone="success" label="Done" className={className} />;
}

const moduleMeta: Record<ModuleKey, { label: string; icon: ReactNode }> = {
  projects: { label: 'Projects', icon: <FolderKanban className="h-3 w-3 shrink-0" aria-hidden="true" /> },
  clients: { label: 'Clients', icon: <Users className="h-3 w-3 shrink-0" aria-hidden="true" /> },
  finance: { label: 'Finance', icon: <Receipt className="h-3 w-3 shrink-0" aria-hidden="true" /> },
  hiring: { label: 'Hiring', icon: <UserPlus className="h-3 w-3 shrink-0" aria-hidden="true" /> },
  sales: { label: 'Sales', icon: <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" /> },
};

export function ModuleTag({ module, className }: { module: ModuleKey; className?: string }) {
  const meta = moduleMeta[module];
  return <StatusTag tone="module" label={meta.label} icon={meta.icon} className={className} />;
}
