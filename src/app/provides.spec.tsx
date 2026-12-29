import { useQueryClient } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { useLocation } from 'react-router';
import { useTheme } from '@shared/theme/theme-context';
import { AppProviders } from './providers';

function ProvidersProbe() {
  const { resolvedTheme } = useTheme();
  const queryClient = useQueryClient();
  const location = useLocation();

  return (
    <div>
      <span data-testid="theme">{resolvedTheme}</span>
      <span data-testid="has-query-client">{String(Boolean(queryClient))}</span>
      <span data-testid="pathname">{location.pathname}</span>
    </div>
  );
}

describe('AppProviders', () => {
  it('provides Theme, TanStack Query, and Router contexts to descendants', () => {
    render(
      <AppProviders>
        <ProvidersProbe />
      </AppProviders>,
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(screen.getByTestId('has-query-client')).toHaveTextContent('true');
    expect(screen.getByTestId('pathname')).toHaveTextContent('/');
  });
});
