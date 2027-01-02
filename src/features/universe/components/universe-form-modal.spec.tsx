import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { API_BASE_URL } from '@app/api';
import { makeApiErrorResponse } from '@test/fixtures/api-error.fixture';
import { makeUniverse } from '@test/fixtures/universe.fixture';
import { mswServer } from '@test/msw/server';
import { renderWithProviders } from '@test/render-with-providers';
import { UniverseFormModal } from './universe-form-modal';
import { CALENDAR_TYPE_LABELS } from '../universe-metadata';

describe('UniverseFormModal', () => {
  it('validates inputs and creates a new universe sending normalized payload', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onSuccess = vi.fn();
    let capturedPayload: unknown = null;

    const createdUniverse = makeUniverse({
      name: 'CONAF 2026',
      kind: 'CUSTOM',
      baseStartYear: 2028,
      defaultCalendarType: 'CALENDAR_YEAR',
      isPublicRead: false,
      description: null,
    });

    mswServer.use(
      http.post(`${API_BASE_URL}/universes`, async ({ request }) => {
        capturedPayload = await request.json();
        return HttpResponse.json(createdUniverse, { status: 201 });
      }),
    );

    renderWithProviders(
      <UniverseFormModal open onOpenChange={onOpenChange} onSuccess={onSuccess} />,
    );

    await user.click(screen.getByRole('button', { name: 'Create universe' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Name'), '  CONAF 2026  ');
    await user.click(screen.getByRole('combobox', { name: 'Kind' }));
    await user.click(screen.getByRole('option', { name: 'Custom' }));

    const yearInput = screen.getByLabelText('Base start year');
    await user.clear(yearInput);
    await user.type(yearInput, '2028');

    await user.click(screen.getByRole('combobox', { name: 'Default calendar type' }));
    await user.click(screen.getByRole('option', { name: CALENDAR_TYPE_LABELS.CALENDAR_YEAR }));
    await user.click(screen.getByLabelText(/Public read access/i));

    await user.click(screen.getByRole('button', { name: 'Create universe' }));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(createdUniverse);
    });

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(capturedPayload).toEqual({
      name: 'CONAF 2026',
      description: null,
      kind: 'CUSTOM',
      baseStartYear: 2028,
      defaultCalendarType: 'CALENDAR_YEAR',
      isPublicRead: false,
    });
  });

  it('pre-fills fields in edit mode and displays server errors on failure', async () => {
    const user = userEvent.setup();
    const existing = makeUniverse({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Brasil 8 Tiers',
      description: 'Full Brazilian pyramid',
      baseStartYear: 2025,
    });

    mswServer.use(
      http.patch(`${API_BASE_URL}/universes/${existing.id}`, () =>
        HttpResponse.json(
          makeApiErrorResponse({
            statusCode: 422,
            code: 'UNIVERSE_UPDATE_ERROR',
            message: 'Cannot update archived universe.',
            path: `/api/v1/universes/${existing.id}`,
          }),
          { status: 422 },
        ),
      ),
    );

    renderWithProviders(<UniverseFormModal open onOpenChange={vi.fn()} universe={existing} />);

    expect(screen.getByLabelText('Name')).toHaveValue('Brasil 8 Tiers');
    expect(screen.getByLabelText('Description')).toHaveValue('Full Brazilian pyramid');

    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot update archived universe.');
  });
});
