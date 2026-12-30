import type { UserProfile } from '@futatlas/libs/contracts';
import { screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router';
import { renderWithProviders } from '@test/render-with-providers';
import { AuthProvider } from './auth-provider';
import { ProtectedRoute } from './protected-route';

function LoginProbe() {
  const location = useLocation();
  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  return (
    <div>
      <h1>Login page</h1>
      <span data-testid="from-path">{fromPath ?? 'none'}</span>
    </div>
  );
}

function makeUser(role: UserProfile['role']): UserProfile {
  return {
    id: 'user-1',
    email: 'member@futatlas.dev',
    role,
  } as UserProfile;
}

describe('ProtectedRoute', () => {
  it('redirects unauthenticated visitors to /login preserving the requested location', () => {
    renderWithProviders(
      <AuthProvider initialUser={null}>
        <Routes>
          <Route path="/login" element={<LoginProbe />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/universes/manage" element={<h1>Manage universes</h1>} />
          </Route>
        </Routes>
      </AuthProvider>,
      { initialEntries: ['/universes/manage'] },
    );

    expect(screen.getByRole('heading', { name: 'Login page' })).toBeInTheDocument();
    expect(screen.getByTestId('from-path')).toHaveTextContent('/universes/manage');
  });

  it('redirects authenticated users without a required role to /forbidden', () => {
    renderWithProviders(
      <AuthProvider initialUser={makeUser('USER')}>
        <Routes>
          <Route path="/forbidden" element={<h1>Access denied</h1>} />
          <Route element={<ProtectedRoute allowedRoles={['EDITOR', 'ADMIN']} />}>
            <Route path="/universes/manage" element={<h1>Manage universes</h1>} />
          </Route>
        </Routes>
      </AuthProvider>,
      { initialEntries: ['/universes/manage'] },
    );

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
  });

  it('renders nested route content when user has an allowed role', () => {
    renderWithProviders(
      <AuthProvider initialUser={makeUser('EDITOR')}>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={['EDITOR', 'ADMIN']} />}>
            <Route path="/universes/manage" element={<h1>Manage universes</h1>} />
          </Route>
        </Routes>
      </AuthProvider>,
      { initialEntries: ['/universes/manage'] },
    );

    expect(screen.getByRole('heading', { name: 'Manage universes' })).toBeInTheDocument();
  });
});
