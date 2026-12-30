import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { API_BASE_URL } from '@app/api';
import { makeAuthTokensResponse, makeUserProfile } from '@test/fixtures/auth.fixture';
import { mswServer } from '@test/msw/server';
import { renderWithProviders } from '@test/render-with-providers';
import { AuthProvider } from '../auth-provider';
import { resetAuthSessionStore } from '../auth-session-store';
import { ProtectedRoute } from '../protected-route';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  afterEach(() => {
    resetAuthSessionStore();
  });

  it('validates fields with zodResolver before sending a request', async () => {
    const user = userEvent.setup();
    const loginSpy = vi.fn();

    mswServer.use(
      http.post(`${API_BASE_URL}/auth/login`, () => {
        loginSpy();
        return HttpResponse.json(makeAuthTokensResponse());
      }),
    );

    renderWithProviders(
      <AuthProvider initialUser={null}>
        <LoginPage />
      </AuthProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0);
    expect(loginSpy).not.toHaveBeenCalled();
  });

  it('displays an error alert when the backend rejects credentials with 401', async () => {
    const user = userEvent.setup();

    mswServer.use(
      http.post(`${API_BASE_URL}/auth/login`, () =>
        HttpResponse.json(
          { statusCode: 401, code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' },
          { status: 401 },
        ),
      ),
    );

    renderWithProviders(
      <AuthProvider initialUser={null}>
        <LoginPage />
      </AuthProvider>,
    );

    await user.type(screen.getByLabelText('Email'), 'editor@futatlas.dev');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  });

  it('signs in and redirects back to the originally requested protected route', async () => {
    const user = userEvent.setup();
    const editorProfile = makeUserProfile({ email: 'editor@futatlas.dev', role: 'EDITOR' });

    mswServer.use(
      http.post(`${API_BASE_URL}/auth/login`, () =>
        HttpResponse.json(makeAuthTokensResponse({ user: editorProfile })),
      ),
      http.get(`${API_BASE_URL}/iam/me`, () => HttpResponse.json(editorProfile)),
    );

    renderWithProviders(
      <AuthProvider initialUser={null}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute allowedRoles={['EDITOR', 'ADMIN']} />}>
            <Route path="/universes/manage" element={<h1>Universe studio</h1>} />
          </Route>
        </Routes>
      </AuthProvider>,
      { initialEntries: ['/universes/manage'] },
    );

    expect(screen.getByRole('heading', { name: 'Sign in to FutAtlas' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), '  EDITOR@FUTATLAS.DEV ');
    await user.type(screen.getByLabelText('Password'), 'strong-password-123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Universe studio' })).toBeInTheDocument();
    });
  });
});
