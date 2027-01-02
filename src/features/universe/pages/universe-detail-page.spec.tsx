import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { API_BASE_URL } from '@app/api';
import { AuthProvider } from '@features/auth/auth-provider';
import { makeApiErrorResponse } from '@test/fixtures/api-error.fixture';
import { makeUserProfile } from '@test/fixtures/auth.fixture';
import { makePaginatedUniverses, makeUniverseDetail } from '@test/fixtures/universe.fixture';
import { mswServer } from '@test/msw/server';
import { renderWithProviders } from '@test/render-with-providers';
import { ActiveUniverseProvider } from '../active-universe-provider';
import { UniverseDetailPage } from './universe-detail-page';

function renderDetailRoute(path: string, user: ReturnType<typeof makeUserProfile> | null = null) {
  return renderWithProviders(
    <AuthProvider initialUser={user}>
      <ActiveUniverseProvider>
        <Routes>
          <Route path="/" element={<h1>Directory home</h1>} />
          <Route path="/universes/:idOrSlug" element={<UniverseDetailPage />} />
        </Routes>
      </ActiveUniverseProvider>
    </AuthProvider>,
    { initialEntries: [path] },
  );
}

describe('UniverseDetailPage', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('renders universe metadata and domain counts for anonymous visitors', async () => {
    const detail = makeUniverseDetail({
      name: 'CONAF 2026',
      slug: 'conaf-2026',
      baseStartYear: 2026,
      dataVersion: 4,
      counts: { organizations: 6, stadiums: 32, clubs: 64 },
    });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes/conaf-2026`, () => HttpResponse.json(detail)),
      http.get(`${API_BASE_URL}/universes`, () => HttpResponse.json(makePaginatedUniverses([]))),
    );

    renderDetailRoute('/universes/conaf-2026');

    expect(await screen.findByRole('heading', { name: 'CONAF 2026' })).toBeInTheDocument();
    expect(screen.getByText('/conaf-2026')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('32')).toBeInTheDocument();
    expect(screen.getByText('64')).toBeInTheDocument();
    expect(screen.getByText('v4')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('renders a 404 empty state when universe does not exist', async () => {
    mswServer.use(
      http.get(`${API_BASE_URL}/universes/missing-slug`, () =>
        HttpResponse.json(
          makeApiErrorResponse({
            statusCode: 404,
            code: 'UNIVERSE_NOT_FOUND',
            message: 'Universe not found',
            path: '/api/v1/universes/missing-slug',
          }),
          { status: 404 },
        ),
      ),
    );

    renderDetailRoute('/universes/missing-slug');

    expect(await screen.findByRole('heading', { name: 'Universe not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to universes' })).toHaveAttribute('href', '/');
  });

  it('allows owner to edit with slug redirect, publish, and delete back to home', async () => {
    const user = userEvent.setup();
    const owner = makeUserProfile({ id: 'owner-1', role: 'EDITOR' });

    let currentDetail = makeUniverseDetail({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Original Draft',
      slug: 'original-draft',
      status: 'DRAFT',
      dataVersion: 1,
      ownerId: owner.id,
    });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, () =>
        HttpResponse.json(makePaginatedUniverses([currentDetail])),
      ),
      http.get(`${API_BASE_URL}/universes/:idOrSlug`, () => HttpResponse.json(currentDetail)),
      http.patch(`${API_BASE_URL}/universes/${currentDetail.id}`, () => {
        currentDetail = {
          ...currentDetail,
          name: 'Renamed Draft',
          slug: 'renamed-draft',
        };
        return HttpResponse.json(currentDetail);
      }),
      http.patch(`${API_BASE_URL}/universes/${currentDetail.id}/status`, () => {
        currentDetail = {
          ...currentDetail,
          status: 'PUBLISHED',
          dataVersion: 2,
        };
        return HttpResponse.json(currentDetail);
      }),
      http.delete(`${API_BASE_URL}/universes/${currentDetail.id}`, () => {
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderDetailRoute('/universes/original-draft', owner);

    expect(await screen.findByRole('heading', { name: 'Original Draft' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Renamed Draft');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('/renamed-draft')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Publish' }));
    await waitFor(() => {
      expect(screen.getByText('v2')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Delete universe' }));

    expect(await screen.findByRole('heading', { name: 'Directory home' })).toBeInTheDocument();
  });
});
