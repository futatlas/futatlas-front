import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { API_BASE_URL } from '@app/api';
import { makeApiErrorResponse } from '@test/fixtures/api-error.fixture';
import { makeUniverse } from '@test/fixtures/universe.fixture';
import { mswServer } from '@test/msw/server';
import { renderWithProviders } from '@test/render-with-providers';
import { DeleteUniverseModal } from './delete-universe-modal';

describe('DeleteUniverseModal', () => {
  it('deletes the selected universe and invokes onDeleted callback', async () => {
    const user = userEvent.setup();
    const universe = makeUniverse({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Old League',
    });
    const onOpenChange = vi.fn();
    const onDeleted = vi.fn();

    mswServer.use(
      http.delete(
        `${API_BASE_URL}/universes/${universe.id}`,
        () => new HttpResponse(null, { status: 204 }),
      ),
    );

    renderWithProviders(
      <DeleteUniverseModal universe={universe} onOpenChange={onOpenChange} onDeleted={onDeleted} />,
    );

    expect(screen.getByText('Old League')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete universe' }));

    await waitFor(() => {
      expect(onDeleted).toHaveBeenCalledWith(universe.id);
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('shows server error message when delete request fails', async () => {
    const user = userEvent.setup();
    const universe = makeUniverse({
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Locked League',
    });

    mswServer.use(
      http.delete(`${API_BASE_URL}/universes/${universe.id}`, () =>
        HttpResponse.json(
          makeApiErrorResponse({
            statusCode: 403,
            code: 'FORBIDDEN',
            message: 'You do not own this universe.',
            path: `/api/v1/universes/${universe.id}`,
          }),
          { status: 403 },
        ),
      ),
    );

    renderWithProviders(<DeleteUniverseModal universe={universe} onOpenChange={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Delete universe' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('You do not own this universe.');
  });
});
