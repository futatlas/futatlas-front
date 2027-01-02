import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pagination } from './pagination';

describe('Pagination', () => {
  it('renders nothing when there is only one page or fewer', () => {
    const { container } = render(
      <Pagination page={1} totalPages={1} totalItems={5} onPageChange={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('navigates with Previous, Next, and direct page number buttons', async () => {
    const user = userEvent.setup();
    const handlePageChange = vi.fn();

    render(
      <Pagination
        page={2}
        totalPages={4}
        totalItems={35}
        itemLabel="universes"
        onPageChange={handlePageChange}
      />,
    );

    expect(screen.getByText(/35 universes/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(handlePageChange).toHaveBeenLastCalledWith(1);

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(handlePageChange).toHaveBeenLastCalledWith(3);

    await user.click(screen.getByRole('button', { name: 'Page 4' }));
    expect(handlePageChange).toHaveBeenLastCalledWith(4);
  });

  it('disables boundary buttons and renders ellipses for large page ranges', () => {
    const { rerender } = render(<Pagination page={1} totalPages={10} onPageChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).not.toBeDisabled();

    rerender(<Pagination page={5} totalPages={10} onPageChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Page 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 4' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 5' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Page 6' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 10' })).toBeInTheDocument();

    rerender(<Pagination page={10} totalPages={10} onPageChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });
});
