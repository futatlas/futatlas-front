import * as SelectPrimitive from '@radix-ui/react-select';
import { useId } from 'react';
import { cn } from '@shared/lib/cn';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectProps {
  readonly id?: string;
  readonly label?: string;
  readonly ariaLabel?: string;
  readonly placeholder?: string;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly options: readonly SelectOption[];
  readonly error?: string;
  readonly helperText?: string;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function Select({
  id,
  label,
  ariaLabel,
  placeholder = 'Select an option',
  value,
  defaultValue,
  onValueChange,
  options,
  error,
  helperText,
  disabled,
  className,
}: SelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const feedbackId = `${triggerId}-feedback`;
  const hasFeedback = Boolean(error || helperText);

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label ? (
        <label htmlFor={triggerId} className="text-sm font-medium text-fg-primary">
          {label}
        </label>
      ) : null}

      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectPrimitive.Trigger
          id={triggerId}
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={hasFeedback ? feedbackId : undefined}
          className={cn(
            'flex h-10 w-full items-center justify-between gap-2 rounded-md border bg-surface px-3 text-sm text-fg-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 data-placeholder:text-fg-muted',
            error ? 'border-danger focus-visible:ring-danger' : 'border-border-strong',
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon asChild>
            <ChevronDown className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className="z-50 min-w-(--radix-select-trigger-width) overflow-hidden rounded-md border border-border-subtle bg-surface shadow-lg"
          >
            <SelectPrimitive.Viewport className="p-1">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="relative flex w-full cursor-pointer select-none items-center rounded-sm py-2 pl-8 pr-3 text-sm text-fg-primary outline-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-surface-elevated"
                >
                  <span className="absolute left-2 flex h-4 w-4 items-center justify-center text-accent">
                    <SelectPrimitive.ItemIndicator>
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </SelectPrimitive.ItemIndicator>
                  </span>
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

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
