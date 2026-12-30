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
import { RegisterPage } from './register-page';
import { makeApiErrorResponse } from '@/test/fixtures/api-error.fixture';

describe('RegisterPage', () => {
  afterEach(() => {
    resetAuthSessionStore();
  });

  it('registers a new account with normalized fields and redirects to home', async () => {
    const user = userEvent.setup();
    let capturedPayload: unknown = null;
    const createdUser = makeUserProfile({
      email: 'coach@futatlas.dev',
      displayName: 'Coach Luan',
      preferredLocale: 'pt-BR',
    });

    mswServer.use(
      http.post(`${API_BASE_URL}/auth/register`, async ({ request }) => {
        capturedPayload = await request.json();
        return HttpResponse.json(makeAuthTokensResponse({ user: createdUser }), { status: 201 });
      }),
      http.get(`${API_BASE_URL}/iam/me`, () => HttpResponse.json(createdUser)),
    );

    renderWithProviders(
      <AuthProvider initialUser={null}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<h1>Home dashboard</h1>} />
        </Routes>
      </AuthProvider>,
      { initialEntries: ['/register'] },
    );

    await user.type(screen.getByLabelText('Display name'), '  Coach Luan  ');
    await user.type(screen.getByLabelText('Email'), 'COACH@FUTATLAS.DEV');
    await user.type(screen.getByLabelText('Password'), 'strong-password-123');
    await user.click(screen.getByRole('combobox', { name: 'Preferred language' }));
    await user.click(screen.getByRole('option', { name: 'Português (Brasil)' }));
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Home dashboard' })).toBeInTheDocument();
    });

    expect(capturedPayload).toEqual({
      displayName: 'Coach Luan',
      email: 'coach@futatlas.dev',
      password: 'strong-password-123',
      preferredLocale: 'pt-BR',
    });
  });

  it('displays server conflict error when the email is already registered', async () => {
    const user = userEvent.setup();

    mswServer.use(
      http.post(`${API_BASE_URL}/auth/register`, () =>
        HttpResponse.json(
          makeApiErrorResponse({
            statusCode: 409,
            code: 'EMAIL_ALREADY_EXISTS',
            message: 'An account with this email already exists.',
            path: '/api/v1/auth/register',
          }),
          { status: 409 },
        ),
      ),
    );

    renderWithProviders(
      <AuthProvider initialUser={null}>
        <RegisterPage />
      </AuthProvider>,
    );

    await user.type(screen.getByLabelText('Display name'), 'Existing User');
    await user.type(screen.getByLabelText('Email'), 'taken@futatlas.dev');
    await user.type(screen.getByLabelText('Password'), 'strong-password-123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An account with this email already exists.',
    );
  });
});
