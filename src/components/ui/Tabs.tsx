import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export interface TabsProps<T extends string = string> {
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  variant?: 'underline' | 'segmented';
  className?: string;
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  variant = 'underline',
  className,
}: TabsProps<T>) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex = index;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % items.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + items.length) % items.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = items.length - 1;
    else return;

    e.preventDefault();
    const next = items[nextIndex];
    onChange(next.id);
    tabRefs.current[nextIndex]?.focus();
  }

  if (variant === 'segmented') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          'inline-flex items-center gap-0.5 rounded-[var(--radius-sm)] border border-border bg-subtle p-0.5 max-w-full overflow-x-auto',
          className
        )}
      >
        {items.map((item, index) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ease-out',
                active
                  ? 'bg-surface text-ink shadow-[var(--shadow-xs)]'
                  : 'text-ink-secondary hover:text-ink'
              )}
            >
              {item.icon && <span className="shrink-0 inline-flex">{item.icon}</span>}
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span
                  className={cn(
                    'tabular-nums text-[11px] font-medium rounded-full px-1.5 py-px leading-[1.3]',
                    active ? 'bg-subtle text-ink-secondary' : 'bg-border/70 text-ink-muted'
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'flex items-center gap-1 border-b border-border overflow-x-auto overflow-y-hidden max-w-full',
        className
      )}
    >
      {items.map((item, index) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              'relative inline-flex items-center gap-1.5 px-3 py-2.5 text-[13.5px] font-medium whitespace-nowrap transition-colors duration-150 ease-out',
              active ? 'text-ink' : 'text-ink-secondary hover:text-ink'
            )}
          >
            {item.icon && <span className="shrink-0 inline-flex">{item.icon}</span>}
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={cn(
                  'tabular-nums text-[11px] font-medium rounded-full px-1.5 py-px leading-[1.3]',
                  active ? 'bg-accent-soft text-accent' : 'bg-subtle text-ink-muted'
                )}
              >
                {item.count}
              </span>
            )}
            {active && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-accent rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
