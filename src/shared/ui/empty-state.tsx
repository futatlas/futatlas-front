import type { ReactNode } from 'react';
import { cn } from '@shared/lib/cn';

export interface EmptyStateProps {
  readonly title: string;
  readonly description?: string;
  readonly icon?: ReactNode;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface px-6 py-12 text-center',
        className,
      )}
    >
      {icon ? (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-elevated text-fg-muted">
          {icon}
        </div>
      ) : null}

      <h3 className="text-base font-semibold text-fg-primary">{title}</h3>

      {description ? <p className="mt-1 max-w-md text-sm text-fg-muted">{description}</p> : null}

      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
