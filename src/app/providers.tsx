import { useState, type ReactNode } from 'react';
import { createAppQueryClient } from './query-client';
import { ThemeProvider } from '@/shared/theme/theme-provider';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router';

export interface AppProviderProps {
  readonly children: ReactNode;
}

export function AppProviders({ children }: AppProviderProps) {
  const [queryClient] = useState(createAppQueryClient);

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>{children}</BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
