import { render, screen } from '@testing-library/react';
import { Skeleton } from './skeleton';

describe('Skeleton', () => {
  it('renders a decorative pulsing placeholder with custom dimensions', () => {
    render(<Skeleton data-testid="row-skeleton" className="h-6 w-48" />);

    const skeleton = screen.getByTestId('row-skeleton');
    expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    expect(skeleton).toHaveClass('animate-pulse', 'bg-surface-elevated', 'h-6', 'w-48');
  });
});
