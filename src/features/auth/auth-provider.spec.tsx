import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { API_BASE_URL } from '@app/api';
import { mswServer } from '@test/msw/server';
import { renderWithProviders } from '@test/render-with-providers';
import { useAuth } from './auth-context';
import { AuthProvider } from './auth-provider';
import { getAccessToken, notifyUnauthorized, resetAuthSessionStore } from './auth-session-store';

act(() => {
  notifyUnauthorized();
});

function AuthProbe() {
  const { status, user, isAuthenticated, login, logout } = useAuth();

  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="authenticated">{String(isAuthenticated)}</span>
      <span data-testid="email">{user?.email ?? 'none'}</span>
      <button
        type="button"
        onClick={() => void login({ email: 'admin@futatlas.dev', password: 'Password123!' })}
      >
        Sign in
      </button>
      <button type="button" onClick={() => void logout()}>
        Sign out
      </button>
    </div>
  );
}

describe('AuthProvider', () => {
  afterEach(() => {
    resetAuthSessionStore();
  });

  it('restores an existing session on mount via refresh cookie and loads user profile', async () => {
    mswServer.use(
      http.post(`${API_BASE_URL}/auth/refresh`, () =>
        HttpResponse.json({ accessToken: 'bootstrapped-token' }),
      ),
      http.get(`${API_BASE_URL}/iam/me`, () =>
        HttpResponse.json({
          id: 'user-1',
          email: 'luan@futatlas.dev',
          role: 'ADMIN',
        }),
      ),
    );

    renderWithProviders(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    expect(screen.getByTestId('status')).toHaveTextContent('loading');

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    });
    expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
    expect(screen.getByTestId('email')).toHaveTextContent('luan@futatlas.dev');
    expect(getAccessToken()).toBe('bootstrapped-token');
  });

  it('settles into unauthenticated state when refresh fails, then supports login and logout', async () => {
    const user = userEvent.setup();

    mswServer.use(
      http.post(`${API_BASE_URL}/auth/refresh`, () =>
        HttpResponse.json(
          { statusCode: 401, code: 'UNAUTHORIZED', message: 'No cookie' },
          { status: 401 },
        ),
      ),
      http.post(`${API_BASE_URL}/auth/login`, () =>
        HttpResponse.json({ accessToken: 'login-token' }),
      ),
      http.get(`${API_BASE_URL}/iam/me`, () =>
        HttpResponse.json({
          id: 'user-2',
          email: 'admin@futatlas.dev',
          role: 'ADMIN',
        }),
      ),
      http.post(`${API_BASE_URL}/auth/logout`, () => new HttpResponse(null, { status: 204 })),
    );

    renderWithProviders(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated');
    });

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    });
    expect(screen.getByTestId('email')).toHaveTextContent('admin@futatlas.dev');

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated');
    });
    expect(screen.getByTestId('email')).toHaveTextContent('none');
    expect(getAccessToken()).toBeNull();
  });

  it('clears authenticated session when an unauthorized event is emitted', async () => {
    mswServer.use(
      http.post(`${API_BASE_URL}/auth/refresh`, () =>
        HttpResponse.json({ accessToken: 'active-token' }),
      ),
      http.get(`${API_BASE_URL}/iam/me`, () =>
        HttpResponse.json({
          id: 'user-3',
          email: 'editor@futatlas.dev',
          role: 'EDITOR',
        }),
      ),
    );

    renderWithProviders(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    });

    notifyUnauthorized();

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated');
    });
    expect(getAccessToken()).toBeNull();
  });
});
