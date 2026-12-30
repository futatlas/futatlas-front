import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from '@features/auth/auth-provider';
import { makeUserProfile } from '@test/fixtures/auth.fixture';
import { renderWithProviders } from '@test/render-with-providers';
import { AppRouter } from './router';

describe('AppRouter', () => {
  it('renders the home route at "/"', () => {
    renderWithProviders(
      <AuthProvider initialUser={null}>
        <AppRouter />
      </AuthProvider>,
      { initialEntries: ['/'] },
    );

    expect(screen.getByRole('heading', { name: 'FutAtlas' })).toBeInTheDocument();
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

  it('allows EDITOR accounts to access /studio', () => {
    renderWithProviders(
      <AuthProvider initialUser={makeUserProfile({ role: 'EDITOR' })}>
        <AppRouter />
      </AuthProvider>,
      { initialEntries: ['/studio'] },
    );

    expect(screen.getByRole('heading', { name: 'Universe Studio' })).toBeInTheDocument();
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
    expect(screen.getByRole('heading', { name: 'FutAtlas' })).toBeInTheDocument();
  });
});
