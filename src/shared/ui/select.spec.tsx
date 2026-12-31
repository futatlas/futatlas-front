import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from './select';

const KIND_OPTIONS = [
  { value: 'FANTASY', label: 'Fantasy' },
  { value: 'REAL', label: 'Real' },
  { value: 'CUSTOM', label: 'Custom' },
] as const;

describe('Select', () => {
  it('opens options list and notifies value changes when an option is selected', async () => {
    const user = userEvent.setup();
    const handleValueChange = vi.fn();

    render(
      <Select
        label="Universe kind"
        placeholder="Choose a kind"
        helperText="Defines the base world rules"
        options={KIND_OPTIONS}
        onValueChange={handleValueChange}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Universe kind' });
    expect(trigger).toHaveTextContent('Choose a kind');
    expect(trigger).toHaveAccessibleDescription('Defines the base world rules');

    await user.click(trigger);
    await user.click(screen.getByRole('option', { name: 'Real' }));

    expect(handleValueChange).toHaveBeenCalledWith('REAL');
    expect(trigger).toHaveTextContent('Real');
  });

  it('marks trigger as invalid and displays error message over helper text', () => {
    render(
      <Select
        label="Calendar type"
        options={[{ value: 'SPLIT_YEAR', label: 'Split year' }]}
        helperText="Optional note"
        error="Calendar type is required"
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Calendar type' });
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Calendar type is required');
    expect(screen.queryByText('Optional note')).not.toBeInTheDocument();
  });

  it('supports accessible naming via ariaLabel when no visible label is rendered', () => {
    render(<Select ariaLabel="Active universe" options={KIND_OPTIONS} value="FANTASY" />);

    expect(screen.getByRole('combobox', { name: 'Active universe' })).toHaveTextContent('Fantasy');
  });
});
