import { useId, type ComponentProps } from 'react';
import { cn } from '@shared/lib/cn';

export interface InputProps extends ComponentProps<'input'> {
  readonly label?: string;
  readonly error?: string;
  readonly helperText?: string;
}

export function Input({ id, label, error, helperText, className, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const feedbackId = `${inputId}-feedback`;
  const hasFeedback = Boolean(error || helperText);

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-sm font-medium text-fg-primary">
          {label}
        </label>
      ) : null}

      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={hasFeedback ? feedbackId : undefined}
        className={cn(
          'h-10 w-full rounded-md border bg-surface px-3 text-sm text-fg-primary placeholder:text-fg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-danger focus-visible:ring-danger' : 'border-border-strong',
          className,
        )}
        {...props}
      />

      {error ? (
        <p id={feedbackId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : helperText ? (
        <p id={feedbackId} className="text-xs text-fg-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
