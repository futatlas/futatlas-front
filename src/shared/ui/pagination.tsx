import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@shared/lib/cn';
import { Button } from './button';

export interface PaginationProps {
  readonly page: number;
  readonly totalPages: number;
  readonly totalItems?: number;
  readonly itemLabel?: string;
  readonly onPageChange: (nextPage: number) => void;
  readonly className?: string;
}

type PaginationItem = number | 'ellipsis-start' | 'ellipsis-end';

function buildPaginationItems(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: PaginationItem[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    items.push('ellipsis-start');
  }

  for (let pageNumber = windowStart; pageNumber <= windowEnd; pageNumber += 1) {
    items.push(pageNumber);
  }

  if (windowEnd < totalPages - 1) {
    items.push('ellipsis-end');
  }

  items.push(totalPages);
  return items;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  itemLabel = 'items',
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const items = buildPaginationItems(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-col gap-3 border-t border-border-subtle pt-4 text-sm text-fg-secondary sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <span>
        Page <strong className="text-fg-primary">{page}</strong> of{' '}
        <strong className="text-fg-primary">{totalPages}</strong>
        {totalItems !== undefined ? ` (${totalItems} ${itemLabel})` : null}
      </span>

      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </Button>

        <div className="hidden items-center gap-1 sm:flex">
          {items.map((item) => {
            if (typeof item !== 'number') {
              return (
                <span key={item} aria-hidden="true" className="px-2 text-fg-muted">
                  &hellip;
                </span>
              );
            }

            const isCurrent = item === page;

            return (
              <Button
                key={item}
                variant={isCurrent ? 'primary' : 'ghost'}
                size="sm"
                aria-label={`Page ${item}`}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => onPageChange(item)}
                className="min-w-8 px-2"
              >
                {item}
              </Button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
