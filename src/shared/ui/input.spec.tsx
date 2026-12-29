import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './input';

describe('Input', () => {
  it('links label and helper text to the input element', async () => {
    const user = userEvent.setup();

    render(<Input label="Universe name" helperText="Slug is generated automatically" />);

    const input = screen.getByLabelText('Universe name');
    expect(input).toHaveAccessibleDescription('Slug is generated automatically');
    expect(input).not.toHaveAttribute('aria-invalid');

    await user.type(input, 'CONAF 2026');
    expect(input).toHaveValue('CONAF 2026');
  });

  it('marks input as invalid and announces validation errors', () => {
    render(
      <Input label="Email" helperText="We never share your email" error="Invalid email address" />,
    );

    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Invalid email address');
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email address');
    expect(screen.queryByText('We never share your email')).not.toBeInTheDocument();
  });
});
