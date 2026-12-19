import type { ReactNode } from 'react';
import {
  Info,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownLeft,
  X,
} from 'lucide-react';
import { cn } from '../../lib/cn';

export type AlertTone =
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'waiting-us'
  | 'waiting-client';

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const toneClasses: Record<AlertTone, string> = {
  info: 'bg-subtle border-border-strong text-ink',
  success: 'bg-success-bg border-success-border text-[#14532d]',
  warning: 'bg-warning-bg border-warning-border text-[#713f12]',
  danger: 'bg-danger-bg border-danger-border text-[#7f1d1d]',
  'waiting-us': 'bg-us-bg border-us-border text-[#7c2d12]',
  'waiting-client': 'bg-client-bg border-client-border text-[#1e3a8a]',
};

const iconClasses: Record<AlertTone, string> = {
  info: 'text-ink-secondary',
  success: 'text-success-dot',
  warning: 'text-warning-dot',
  danger: 'text-danger-dot',
  'waiting-us': 'text-us-dot',
  'waiting-client': 'text-client-dot',
};

const icons: Record<AlertTone, ReactNode> = {
  info: <Info className="h-4 w-4 shrink-0" aria-hidden="true" />,
  success: <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />,
  warning: <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />,
  danger: <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />,
  'waiting-us': <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />,
  'waiting-client': <ArrowDownLeft className="h-4 w-4 shrink-0" aria-hidden="true" />,
};

export function Alert({
  tone = 'info',
  title,
  children,
  action,
  onDismiss,
  className,
}: AlertProps) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-[var(--radius-md)] border px-3.5 py-3 text-[13px] leading-[1.45]',
        toneClasses[tone],
        className
      )}
    >
      <span className={cn('mt-0.5 inline-flex shrink-0', iconClasses[tone])}>{icons[tone]}</span>
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold text-[13.5px] leading-[1.35]">{title}</p>}
        <div className={cn(title && 'mt-0.5', 'opacity-95')}>{children}</div>
        {action && <div className="mt-2.5 flex items-center gap-2 flex-wrap">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="shrink-0 rounded-[var(--radius-xs)] p-1 opacity-70 hover:opacity-100 hover:bg-black/5 transition-opacity"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
