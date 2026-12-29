import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './button';

describe('Button', () => {
  it('defaults to type="button" and handles click events', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Create universe</Button>);

    const button = screen.getByRole('button', { name: 'Create universe' });
    expect(button).toHaveAttribute('type', 'button');

    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('disables interaction and sets aria-busy while loading', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Button isLoading onClick={handleClick}>
        Saving
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('renders child element directly when asChild is enabled', () => {
    render(
      <Button asChild variant="secondary">
        <a href="/universes">Explore universes</a>
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Explore universes' });
    expect(link).toHaveAttribute('href', '/universes');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
