import { useQueryClient } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { useLocation } from 'react-router';
import { useAuth } from '@features/auth/auth-context';
import { useTheme } from '@shared/theme/theme-context';
import { AppProviders } from './providers';

function ProvidersProbe() {
  const { resolvedTheme } = useTheme();
  const { status } = useAuth();
  const queryClient = useQueryClient();
  const location = useLocation();

  return (
    <div>
      <span data-testid="theme">{resolvedTheme}</span>
      <span data-testid="auth-status">{status}</span>
      <span data-testid="has-query-client">{String(Boolean(queryClient))}</span>
      <span data-testid="pathname">{location.pathname}</span>
    </div>
  );
}

describe('AppProviders', () => {
  it('provides Theme, TanStack Query, Auth, and Router contexts to descendants', async () => {
    render(
      <AppProviders>
        <ProvidersProbe />
      </AppProviders>,
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(screen.getByTestId('has-query-client')).toHaveTextContent('true');
    expect(screen.getByTestId('pathname')).toHaveTextContent('/');

    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated');
    });
  });
});
