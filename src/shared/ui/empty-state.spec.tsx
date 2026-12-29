import { render, screen } from '@testing-library/react';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  it('renders title, description, icon, and call-to-action slot', () => {
    render(
      <EmptyState
        title="No universes found"
        description="Create your first football universe to get started."
        icon={<span data-testid="globe-icon">🌐</span>}
        action={<button type="button">New universe</button>}
      />,
    );

    expect(screen.getByRole('heading', { name: 'No universes found' })).toBeInTheDocument();
    expect(
      screen.getByText('Create your first football universe to get started.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('globe-icon')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New universe' })).toBeInTheDocument();
  });

  it('omits optional slots when not provided', () => {
    render(<EmptyState title="Nothing here yet" />);

    expect(screen.getByRole('heading', { name: 'Nothing here yet' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
