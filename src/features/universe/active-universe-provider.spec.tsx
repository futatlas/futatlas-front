import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { API_BASE_URL } from '@app/api';
import { makePaginatedUniverses, makeUniverse } from '@test/fixtures/universe.fixture';
import { mswServer } from '@test/msw/server';
import { renderWithProviders } from '@test/render-with-providers';
import { useActiveUniverse } from './active-universe-context';
import { ActiveUniverseProvider } from './active-universe-provider';

function ActiveUniverseProbe() {
  const { universes, activeUniverse, setActiveUniverseId } = useActiveUniverse();

  return (
    <div>
      <span data-testid="active-name">{activeUniverse?.name ?? 'none'}</span>
      {universes.map((universe) => (
        <button key={universe.id} type="button" onClick={() => setActiveUniverseId(universe.id)}>
          Select {universe.name}
        </button>
      ))}
      <button type="button" onClick={() => setActiveUniverseId(null)}>
        Clear selection
      </button>
    </div>
  );
}

describe('ActiveUniverseProvider', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('defaults to the first available universe and persists manual selection in localStorage', async () => {
    const user = userEvent.setup();
    const first = makeUniverse({ id: '11111111-1111-4111-8111-111111111111', name: 'CONAF 2026' });
    const second = makeUniverse({
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Brasil 8 Tiers',
    });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, () =>
        HttpResponse.json(makePaginatedUniverses([first, second])),
      ),
    );

    renderWithProviders(
      <ActiveUniverseProvider>
        <ActiveUniverseProbe />
      </ActiveUniverseProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('active-name')).toHaveTextContent('CONAF 2026');
    });

    await user.click(screen.getByRole('button', { name: 'Select Brasil 8 Tiers' }));

    expect(screen.getByTestId('active-name')).toHaveTextContent('Brasil 8 Tiers');
    expect(window.localStorage.getItem('futatlas-active-universe-id')).toBe(second.id);

    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(window.localStorage.getItem('futatlas-active-universe-id')).toBeNull();
    expect(screen.getByTestId('active-name')).toHaveTextContent('CONAF 2026');
  });

  it('restores a persisted universe ID and falls back cleanly when stored ID is stale', async () => {
    const first = makeUniverse({ id: '11111111-1111-4111-8111-111111111111', name: 'Alpha' });
    const second = makeUniverse({ id: '22222222-2222-4222-8222-222222222222', name: 'Beta' });

    window.localStorage.setItem('futatlas-active-universe-id', second.id);

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, () =>
        HttpResponse.json(makePaginatedUniverses([first, second])),
      ),
    );

    const { unmount } = renderWithProviders(
      <ActiveUniverseProvider>
        <ActiveUniverseProbe />
      </ActiveUniverseProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('active-name')).toHaveTextContent('Beta');
    });

    unmount();
    window.localStorage.setItem('futatlas-active-universe-id', 'stale-removed-id');

    renderWithProviders(
      <ActiveUniverseProvider>
        <ActiveUniverseProbe />
      </ActiveUniverseProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('active-name')).toHaveTextContent('Alpha');
    });
  });
});
