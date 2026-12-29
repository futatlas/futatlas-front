import { render, screen } from '@testing-library/react';
import { Badge } from './badge';

describe('Badge', () => {
  it('renders label text with semantic variant classes', () => {
    render(<Badge variant="success">PUBLISHED</Badge>);

    const badge = screen.getByText('PUBLISHED');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('bg-success-soft', 'text-success');
  });

  it('uses neutral styling by default and merges custom class names', () => {
    render(<Badge className="uppercase">Draft</Badge>);

    const badge = screen.getByText('Draft');
    expect(badge).toHaveClass('bg-surface-elevated', 'uppercase');
  });
});
