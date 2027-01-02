import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { API_BASE_URL } from '@app/api';
import { AuthProvider } from '@features/auth/auth-provider';
import { makeApiErrorResponse } from '@test/fixtures/api-error.fixture';
import { makeUserProfile } from '@test/fixtures/auth.fixture';
import { makePaginatedUniverses, makeUniverse } from '@test/fixtures/universe.fixture';
import { mswServer } from '@test/msw/server';
import { renderWithProviders } from '@test/render-with-providers';
import { ActiveUniverseProvider } from '../active-universe-provider';
import { UniversesPage } from './universes-page';

function renderUniversesPage(options?: {
  readonly user?: ReturnType<typeof makeUserProfile> | null;
  readonly initialEntries?: string[];
}) {
  return renderWithProviders(
    <AuthProvider initialUser={options?.user ?? null}>
      <ActiveUniverseProvider>
        <UniversesPage />
      </ActiveUniverseProvider>
    </AuthProvider>,
    { initialEntries: options?.initialEntries ?? ['/'] },
  );
}

describe('UniversesPage', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('shows loading state and then renders public universes for anonymous visitors', async () => {
    const conaf = makeUniverse({
      name: 'CONAF 2026',
      slug: 'conaf-2026',
      kind: 'FANTASY',
      status: 'PUBLISHED',
      baseStartYear: 2026,
      dataVersion: 2,
    });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, () =>
        HttpResponse.json(makePaginatedUniverses([conaf])),
      ),
    );

    renderUniversesPage();

    expect(screen.getByRole('status', { name: 'Loading universes' })).toBeInTheDocument();

    expect(await screen.findByRole('link', { name: 'CONAF 2026' })).toHaveAttribute(
      'href',
      '/universes/conaf-2026',
    );
    expect(screen.queryByRole('button', { name: 'New universe' })).not.toBeInTheDocument();
  });

  it('renders an empty state and allows clearing active URL filters', async () => {
    const user = userEvent.setup();
    const fallbackUniverse = makeUniverse({ name: 'Brasil 8 Tiers' });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, ({ request }) => {
        const url = new URL(request.url);
        if (url.searchParams.get('search') === 'nonexistent') {
          return HttpResponse.json(makePaginatedUniverses([]));
        }
        return HttpResponse.json(makePaginatedUniverses([fallbackUniverse]));
      }),
    );

    renderUniversesPage({ initialEntries: ['/?search=nonexistent&kind=REAL'] });

    expect(
      await screen.findByRole('heading', { name: 'No matching universes' }),
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!);

    expect(await screen.findByRole('link', { name: 'Brasil 8 Tiers' })).toBeInTheDocument();
  });

  it('renders an error state and retries fetching on Try again click', async () => {
    const user = userEvent.setup();
    let attempts = 0;
    const recovered = makeUniverse({ name: 'Recovered League' });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, ({ request }) => {
        const pageSize = new URL(request.url).searchParams.get('pageSize');
        if (pageSize === '50') {
          return HttpResponse.json(makePaginatedUniverses([]));
        }

        attempts += 1;
        if (attempts === 1) {
          return HttpResponse.json(
            makeApiErrorResponse({
              statusCode: 500,
              code: 'INTERNAL_ERROR',
              message: 'Database temporarily unavailable.',
              path: '/api/v1/universes',
            }),
            { status: 500 },
          );
        }

        return HttpResponse.json(makePaginatedUniverses([recovered]));
      }),
    );

    renderUniversesPage();

    expect(
      await screen.findByRole('heading', { name: 'Failed to load universes' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Database temporarily unavailable.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('link', { name: 'Recovered League' })).toBeInTheDocument();
  });

  it('syncs search, filter selects, and pagination controls with API queries', async () => {
    const user = userEvent.setup();
    const capturedQueries: string[] = [];

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, ({ request }) => {
        const url = new URL(request.url);
        if (url.searchParams.get('pageSize') !== '50') {
          capturedQueries.push(url.searchParams.toString());
        }

        const page = Number(url.searchParams.get('page') ?? '1');
        return HttpResponse.json(
          makePaginatedUniverses([makeUniverse({ name: `Page ${page} World` })], {
            page,
            pageSize: 10,
            totalItems: 25,
            totalPages: 3,
          }),
        );
      }),
    );

    renderUniversesPage();

    expect(await screen.findByRole('link', { name: 'Page 1 World' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('Search universes'), 'america');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    await user.click(screen.getByRole('combobox', { name: 'Filter by kind' }));
    await user.click(screen.getByRole('option', { name: 'Real' }));

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByRole('link', { name: 'Page 2 World' })).toBeInTheDocument();
    expect(capturedQueries.at(-1)).toContain('search=america');
    expect(capturedQueries.at(-1)).toContain('kind=REAL');
    expect(capturedQueries.at(-1)).toContain('page=2');
  });

  it('allows an owner EDITOR to transition status and open create/delete modals', async () => {
    const user = userEvent.setup();
    const editor = makeUserProfile({ id: 'editor-1', role: 'EDITOR' });
    let draftWorld = makeUniverse({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Draft World',
      status: 'DRAFT',
      ownerId: editor.id,
      dataVersion: 1,
    });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, () =>
        HttpResponse.json(makePaginatedUniverses([draftWorld])),
      ),
      http.patch(`${API_BASE_URL}/universes/${draftWorld.id}/status`, () => {
        draftWorld = { ...draftWorld, status: 'PUBLISHED', dataVersion: 2 };
        return HttpResponse.json(draftWorld);
      }),
      http.delete(`${API_BASE_URL}/universes/${draftWorld.id}`, () => {
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderUniversesPage({ user: editor });

    expect(screen.getByRole('button', { name: 'New universe' })).toBeInTheDocument();

    const actionsButton = await screen.findByRole('button', { name: 'Actions for Draft World' });
    await user.click(actionsButton);
    await user.click(screen.getByRole('menuitem', { name: 'Publish' }));

    await waitFor(() => {
      expect(screen.getByText('v2')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Actions for Draft World' }));
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));

    expect(screen.getByRole('dialog', { name: 'Delete universe' })).toBeInTheDocument();
  });

  it('filters to only owned universes in the My universes scope', async () => {
    const editor = makeUserProfile({ id: 'editor-1', role: 'EDITOR' });
    const ownedWorld = makeUniverse({ name: 'My Draft World', ownerId: editor.id });
    const otherWorld = makeUniverse({ name: 'Someone Else World', ownerId: 'other-editor' });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, () =>
        HttpResponse.json(makePaginatedUniverses([ownedWorld, otherWorld])),
      ),
    );

    renderWithProviders(
      <AuthProvider initialUser={editor}>
        <ActiveUniverseProvider>
          <UniversesPage scope="mine" />
        </ActiveUniverseProvider>
      </AuthProvider>,
      { initialEntries: ['/my-universes'] },
    );

    expect(screen.getByRole('heading', { name: 'My universes' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'My Draft World' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Someone Else World' })).not.toBeInTheDocument();
  });
});
