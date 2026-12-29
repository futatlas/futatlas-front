import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from './modal';

describe('Modal', () => {
  it('renders dialog content when open and triggers onOpenChange on close button or Escape', async () => {
    const user = userEvent.setup();
    const handleOpenChange = vi.fn();

    render(
      <Modal
        open
        onOpenChange={handleOpenChange}
        title="Create universe"
        description="Configure your football world settings."
        footer={<button type="button">Save</button>}
      >
        <p>Universe form fields</p>
      </Modal>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Create universe' });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAccessibleDescription('Configure your football world settings.');
    expect(screen.getByText('Universe form fields')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close modal' }));
    expect(handleOpenChange).toHaveBeenCalledWith(false);

    await user.keyboard('{Escape}');
    expect(handleOpenChange).toHaveBeenCalledTimes(2);
  });

  it('does not render dialog content when closed', () => {
    render(
      <Modal open={false} onOpenChange={vi.fn()} title="Hidden modal">
        <p>Secret body</p>
      </Modal>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Secret body')).not.toBeInTheDocument();
  });
});
