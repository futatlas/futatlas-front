import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@test/render-with-providers';
import { AppRouter } from './router';

describe('AppRouter', () => {
  it('renders the home route at "/"', () => {
    renderWithProviders(<AppRouter />, { initialEntries: ['/'] });

    expect(screen.getByRole('heading', { name: 'FutAtlas' })).toBeInTheDocument();
  });

  it('renders a not found page for unknown routes and allows returning home', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRouter />, { initialEntries: ['/does-not-exist'] });

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to home' }));
    expect(screen.getByRole('heading', { name: 'FutAtlas' })).toBeInTheDocument();
  });
});
