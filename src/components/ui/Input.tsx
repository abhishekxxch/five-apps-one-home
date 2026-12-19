import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    leftIcon,
    rightSlot,
    id,
    className,
    containerClassName,
    disabled,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-[12px] font-medium text-ink-secondary leading-[1.4]"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3 inline-flex items-center text-ink-muted"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-9 w-full rounded-[var(--radius-sm)] border bg-surface text-[14px] text-ink placeholder:text-ink-muted transition-colors duration-150 ease-out',
            'focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20',
            'disabled:bg-subtle disabled:text-ink-muted disabled:border-border',
            error
              ? 'border-danger focus:border-danger focus:ring-danger/20'
              : 'border-border-strong hover:border-[#b1b1a6]',
            leftIcon ? 'pl-9' : 'pl-3',
            rightSlot ? 'pr-10' : 'pr-3',
            className
          )}
          {...props}
        />
        {rightSlot && (
          <span className="absolute right-2.5 inline-flex items-center">{rightSlot}</span>
        )}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-[12px] text-danger leading-[1.4]">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="text-[12px] text-ink-muted leading-[1.4]">
            {hint}
          </p>
        )
      )}
    </div>
  );
});
