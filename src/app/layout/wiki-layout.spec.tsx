import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { API_BASE_URL } from '@app/api';
import { AuthProvider } from '@features/auth/auth-provider';
import { ActiveUniverseProvider } from '@features/universe/active-universe-provider';
import { makeUserProfile } from '@test/fixtures/auth.fixture';
import { makePaginatedUniverses, makeUniverse } from '@test/fixtures/universe.fixture';
import { mswServer } from '@test/msw/server';
import { renderWithProviders } from '@test/render-with-providers';
import { WikiLayout } from './wiki-layout';

describe('WikiLayout', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('allows anonymous visitors to browse and switch the active universe in the header', async () => {
    const user = userEvent.setup();
    const conaf = makeUniverse({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'CONAF 2026',
      slug: 'conaf-2026',
      status: 'PUBLISHED',
      dataVersion: 3,
    });
    const europe = makeUniverse({
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Euro Super Pyramid',
      slug: 'euro-super-pyramid',
      status: 'PUBLISHED',
      dataVersion: 1,
    });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, () =>
        HttpResponse.json(makePaginatedUniverses([conaf, europe])),
      ),
    );

    renderWithProviders(
      <AuthProvider initialUser={null}>
        <ActiveUniverseProvider>
          <Routes>
            <Route element={<WikiLayout />}>
              <Route path="/" element={<h1>Universes directory</h1>} />
            </Route>
          </Routes>
        </ActiveUniverseProvider>
      </AuthProvider>,
      { initialEntries: ['/'] },
    );

    expect(screen.getByRole('heading', { name: 'Universes directory' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');

    const selectors = await screen.findAllByRole('combobox', { name: 'Active universe' });
    const headerSelector = selectors[0]!;
    expect(headerSelector).toHaveTextContent('CONAF 2026');
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/universes/conaf-2026',
    );

    await user.click(headerSelector);
    await user.click(screen.getByRole('option', { name: 'Euro Super Pyramid' }));

    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/universes/euro-super-pyramid',
    );
  });

  it('displays authenticated user menu and signs out on demand', async () => {
    const user = userEvent.setup();
    const editor = makeUserProfile({
      displayName: 'Luan Editor',
      email: 'luan@futatlas.dev',
      role: 'EDITOR',
    });

    mswServer.use(
      http.post(`${API_BASE_URL}/auth/logout`, () => new HttpResponse(null, { status: 204 })),
    );

    renderWithProviders(
      <AuthProvider initialUser={editor}>
        <ActiveUniverseProvider>
          <WikiLayout>
            <h1>Content slot</h1>
          </WikiLayout>
        </ActiveUniverseProvider>
      </AuthProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Luan Editor' }));

    expect(screen.getByText('luan@futatlas.dev')).toBeInTheDocument();
    expect(screen.getByText('EDITOR')).toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }));

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    });
  });

  it('toggles mobile navigation drawer button state', async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <AuthProvider initialUser={null}>
        <ActiveUniverseProvider>
          <WikiLayout>
            <h1>Mobile test</h1>
          </WikiLayout>
        </ActiveUniverseProvider>
      </AuthProvider>,
    );

    const openButton = screen.getByRole('button', { name: 'Open navigation menu' });
    expect(openButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(openButton);
    const closeButton = screen.getByRole('button', { name: 'Close navigation menu' });
    expect(closeButton).toHaveAttribute('aria-expanded', 'true');

    await user.click(closeButton);
    expect(screen.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
});
