import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { API_BASE_URL } from '@app/api';
import { AuthProvider } from '@features/auth/auth-provider';
import { makeUserProfile } from '@test/fixtures/auth.fixture';
import { makeUniverseDetail } from '@test/fixtures/universe.fixture';
import { mswServer } from '@test/msw/server';
import { renderWithProviders } from '@test/render-with-providers';
import { AppRouter } from './router';

describe('AppRouter', () => {
  it('renders the public universes directory at "/"', async () => {
    renderWithProviders(
      <AuthProvider initialUser={null}>
        <AppRouter />
      </AuthProvider>,
      { initialEntries: ['/'] },
    );

    expect(await screen.findByRole('heading', { name: 'Universes' })).toBeInTheDocument();
  });

  it('renders the universe detail page at "/universes/:idOrSlug"', async () => {
    const detail = makeUniverseDetail({ name: 'CONAF 2026', slug: 'conaf-2026' });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes/conaf-2026`, () => HttpResponse.json(detail)),
    );

    renderWithProviders(
      <AuthProvider initialUser={null}>
        <AppRouter />
      </AuthProvider>,
      { initialEntries: ['/universes/conaf-2026'] },
    );

    expect(await screen.findByRole('heading', { name: 'CONAF 2026' })).toBeInTheDocument();
  });

  it('redirects unauthenticated visitors on /studio to /login', () => {
    renderWithProviders(
      <AuthProvider initialUser={null}>
        <AppRouter />
      </AuthProvider>,
      { initialEntries: ['/studio'] },
    );

    expect(screen.getByRole('heading', { name: 'Sign in to FutAtlas' })).toBeInTheDocument();
  });

  it('redirects regular USER accounts on /studio to /forbidden', () => {
    renderWithProviders(
      <AuthProvider initialUser={makeUserProfile({ role: 'USER' })}>
        <AppRouter />
      </AuthProvider>,
      { initialEntries: ['/studio'] },
    );

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
  });

  it('allows EDITOR accounts to access /studio and sign out via header menu', async () => {
    const user = userEvent.setup();

    mswServer.use(
      http.post(`${API_BASE_URL}/auth/logout`, () => new HttpResponse(null, { status: 204 })),
    );

    renderWithProviders(
      <AuthProvider initialUser={makeUserProfile({ displayName: 'Luan', role: 'EDITOR' })}>
        <AppRouter />
      </AuthProvider>,
      { initialEntries: ['/studio'] },
    );

    expect(screen.getByRole('heading', { name: 'Universe Studio' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Luan' }));
    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Sign in to FutAtlas' })).toBeInTheDocument();
    });
  });

  it('renders a not found page for unknown routes and allows returning home', async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <AuthProvider initialUser={null}>
        <AppRouter />
      </AuthProvider>,
      { initialEntries: ['/does-not-exist'] },
    );

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to home' }));
    expect(await screen.findByRole('heading', { name: 'Universes' })).toBeInTheDocument();
  });
});
