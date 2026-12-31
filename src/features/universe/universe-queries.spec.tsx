import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { API_BASE_URL } from '@app/api';
import {
  makePaginatedUniverses,
  makeUniverse,
  makeUniverseDetail,
} from '@test/fixtures/universe.fixture';
import { mswServer } from '@test/msw/server';
import {
  universeKeys,
  useChangeUniverseStatusMutation,
  useCreateUniverseMutation,
  useDeleteUniverseMutation,
  useUniverseDetailQuery,
  useUniversesQuery,
  useUpdateUniverseMutation,
} from './universe-queries';

function createQueryWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  function Wrapper({ children }: { readonly children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  return { queryClient, Wrapper };
}

describe('universe-queries', () => {
  it('fetches paginated universes forwarding filter query params', async () => {
    const universe = makeUniverse({ name: 'CONAF 2026', kind: 'FANTASY' });
    let capturedUrl = '';

    mswServer.use(
      http.get(`${API_BASE_URL}/universes`, ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json(makePaginatedUniverses([universe]));
      }),
    );

    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(
      () => useUniversesQuery({ page: 2, pageSize: 10, kind: 'FANTASY', search: 'conaf' }),
      { wrapper: Wrapper },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.data).toEqual([universe]);
    const url = new URL(capturedUrl);
    expect(url.searchParams.get('page')).toBe('2');
    expect(url.searchParams.get('pageSize')).toBe('10');
    expect(url.searchParams.get('kind')).toBe('FANTASY');
    expect(url.searchParams.get('search')).toBe('conaf');
  });

  it('fetches universe details by slug and stays disabled when identifier is undefined', async () => {
    const detail = makeUniverseDetail({
      slug: 'conaf-2026',
      counts: { organizations: 3, stadiums: 12, clubs: 24 },
    });

    mswServer.use(
      http.get(`${API_BASE_URL}/universes/conaf-2026`, () => HttpResponse.json(detail)),
    );

    const { Wrapper } = createQueryWrapper();

    const disabledHook = renderHook(() => useUniverseDetailQuery(undefined), { wrapper: Wrapper });
    expect(disabledHook.result.current.fetchStatus).toBe('idle');

    const activeHook = renderHook(() => useUniverseDetailQuery('conaf-2026'), { wrapper: Wrapper });

    await waitFor(() => {
      expect(activeHook.result.current.isSuccess).toBe(true);
    });

    expect(activeHook.result.current.data?.counts.clubs).toBe(24);
  });

  it('executes create, update, status transition, and delete mutations invalidating cache', async () => {
    const created = makeUniverse({ id: '11111111-1111-4111-8111-111111111111', name: 'New World' });
    const updated = { ...created, name: 'Updated World' };
    const published = { ...updated, status: 'PUBLISHED' as const, dataVersion: 2 };

    mswServer.use(
      http.post(`${API_BASE_URL}/universes`, () => HttpResponse.json(created, { status: 201 })),
      http.patch(`${API_BASE_URL}/universes/${created.id}`, () => HttpResponse.json(updated)),
      http.patch(`${API_BASE_URL}/universes/${created.id}/status`, () =>
        HttpResponse.json(published),
      ),
      http.delete(
        `${API_BASE_URL}/universes/${created.id}`,
        () => new HttpResponse(null, { status: 204 }),
      ),
    );

    const { queryClient, Wrapper } = createQueryWrapper();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const createHook = renderHook(() => useCreateUniverseMutation(), { wrapper: Wrapper });
    const createdResult = await createHook.result.current.mutateAsync({ name: 'New World' });
    expect(createdResult.id).toBe(created.id);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: universeKeys.lists() });

    const updateHook = renderHook(() => useUpdateUniverseMutation(), { wrapper: Wrapper });
    const updatedResult = await updateHook.result.current.mutateAsync({
      universeId: created.id,
      payload: { name: 'Updated World' },
    });
    expect(updatedResult.name).toBe('Updated World');

    const statusHook = renderHook(() => useChangeUniverseStatusMutation(), { wrapper: Wrapper });
    const statusResult = await statusHook.result.current.mutateAsync({
      universeId: created.id,
      payload: { status: 'PUBLISHED' },
    });
    expect(statusResult.status).toBe('PUBLISHED');

    const deleteHook = renderHook(() => useDeleteUniverseMutation(), { wrapper: Wrapper });
    await deleteHook.result.current.mutateAsync(created.id);

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: universeKeys.all });
  });
});
